import React from 'react';
import {
  ActivityIndicator,
  StyleProp,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import SubmitButton from '../elements/SubmitButton';
import VectorIcon from '../elements/VectorIcon';
import PollProgressBar from './PollProgressBar';
import { PollItemData } from './types';

export interface PollCardProps {
  poll: PollItemData;
  onViewResults: (poll: PollItemData) => void;
  onApprove?: (poll: PollItemData) => void;
  onReject?: (poll: PollItemData) => void;
  isUpdating?: boolean;
  containerStyle?: StyleProp<ViewStyle>;
}

const PollCard: React.FC<PollCardProps> = ({
  poll,
  onViewResults,
  onApprove,
  onReject,
  isUpdating = false,
  containerStyle,
}) => {
  const isPending = poll.status === 'pending';
  const isApproved = poll.rawStatus === 'approved';
  const isRejected = poll.rawStatus === 'rejected';

  return (
    <View style={[styles.card, isPending && styles.pendingCard, containerStyle]}>
      {/* Top Status & Audience Row */}
      <View style={styles.topMetaRow}>
        <View style={styles.audiencePill}>
          <VectorIcon
            type="Feather"
            name="users"
            size={wp(3.2)}
            color={COLORS.textSecondary}
          />
          <Text style={styles.audienceText} numberOfLines={1}>
            {poll.audience}
          </Text>
        </View>

        {isPending ? (
          <View style={styles.pendingBadge}>
            <VectorIcon
              type="Feather"
              name="clock"
              size={wp(3.1)}
              color={COLORS.ownerWaitingText}
            />
            <Text style={styles.pendingBadgeText}>Pending Approval</Text>
          </View>
        ) : isApproved ? (
          <View style={styles.approvedBadge}>
            <VectorIcon
              type="Feather"
              name="check-circle"
              size={wp(3.1)}
              color={COLORS.greenPrimary}
            />
            <Text style={styles.approvedBadgeText}>Approved</Text>
          </View>
        ) : isRejected ? (
          <View style={styles.rejectedBadge}>
            <VectorIcon
              type="Feather"
              name="x-circle"
              size={wp(3.1)}
              color={COLORS.red}
            />
            <Text style={styles.rejectedBadgeText}>Rejected</Text>
          </View>
        ) : null}
      </View>

      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => onViewResults(poll)}
      >
        <Text style={styles.questionText}>{poll.question}</Text>
        {poll.description ? (
          <Text style={styles.descriptionText} numberOfLines={2}>
            {poll.description}
          </Text>
        ) : null}
      </TouchableOpacity>

      <Text style={styles.metaText}>
        {poll.participantsCount} participants · {poll.closesLabel}
      </Text>

      <View style={styles.optionsContainer}>
        {poll.options.map(option => (
          <PollProgressBar
            key={option.id}
            label={option.label}
            rightText={`${option.percentage}%`}
            percentage={option.percentage}
            barColor={option.barColor}
          />
        ))}
      </View>

      {isPending && (onApprove || onReject) ? (
        <View style={styles.actionRow}>
          {onReject ? (
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => onReject(poll)}
              style={[
                styles.rejectBtn,
                isUpdating && styles.actionBtnDisabled,
              ]}
              disabled={isUpdating}
            >
              <VectorIcon
                type="Feather"
                name="x"
                size={wp(4)}
                color={COLORS.red}
              />
              <Text style={styles.rejectBtnText}>Reject</Text>
            </TouchableOpacity>
          ) : null}

          {onApprove ? (
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => onApprove(poll)}
              style={[
                styles.approveBtn,
                isUpdating && styles.actionBtnDisabled,
              ]}
              disabled={isUpdating}
            >
              {isUpdating ? (
                <ActivityIndicator size="small" color={COLORS.white} />
              ) : (
                <>
                  <VectorIcon
                    type="Feather"
                    name="check"
                    size={wp(4)}
                    color={COLORS.white}
                  />
                  <Text style={styles.approveBtnText}>Approve</Text>
                </>
              )}
            </TouchableOpacity>
          ) : null}
        </View>
      ) : (
        <SubmitButton
          title="View results"
          variant="outline"
          onPress={() => onViewResults(poll)}
          containerStyle={styles.resultsBtnContainer}
          buttonStyle={styles.resultsBtn}
        />
      )}
    </View>
  );
};

export default PollCard;

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.white,
    borderRadius: wp(4.5),
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    paddingHorizontal: wp(4.5),
    paddingVertical: hp(2),
  },
  pendingCard: {
    borderColor: COLORS.applicantMintBorder,
    backgroundColor: COLORS.white,
  },
  topMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: hp(1.1),
    gap: wp(2),
  },
  audiencePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(1.4),
    backgroundColor: COLORS.lightGrey,
    paddingHorizontal: wp(2.6),
    paddingVertical: hp(0.45),
    borderRadius: wp(3),
    maxWidth: '52%',
  },
  audienceText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.textSecondary,
  },
  pendingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(1.2),
    backgroundColor: COLORS.ownerWaitingBg,
    paddingHorizontal: wp(2.6),
    paddingVertical: hp(0.45),
    borderRadius: wp(3),
  },
  pendingBadgeText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.ownerWaitingText,
  },
  approvedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(1.2),
    backgroundColor: COLORS.badgeGreenBg,
    paddingHorizontal: wp(2.6),
    paddingVertical: hp(0.45),
    borderRadius: wp(3),
  },
  approvedBadgeText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.greenPrimary,
  },
  rejectedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(1.2),
    backgroundColor: '#FDECEC',
    paddingHorizontal: wp(2.6),
    paddingVertical: hp(0.45),
    borderRadius: wp(3),
  },
  rejectedBadgeText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.red,
  },
  questionText: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
    lineHeight: FONTSIZE.small * 1.4,
  },
  descriptionText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
    marginTop: hp(0.4),
    lineHeight: FONTSIZE.xsmall * 1.4,
  },
  metaText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.textSecondary,
    marginTop: hp(0.6),
  },
  optionsContainer: {
    marginTop: hp(1.8),
    gap: hp(1.4),
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(2.8),
    marginTop: hp(2.2),
  },
  rejectBtn: {
    flex: 1,
    height: hp(5.2),
    borderRadius: wp(6),
    borderWidth: 1,
    borderColor: COLORS.red,
    backgroundColor: COLORS.white,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: wp(1.4),
  },
  rejectBtnText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.minTiny,
    color: COLORS.red,
  },
  approveBtn: {
    flex: 1,
    height: hp(5.2),
    borderRadius: wp(6),
    backgroundColor: COLORS.darkBtn,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: wp(1.6),
  },
  actionBtnDisabled: {
    opacity: 0.7,
  },
  approveBtnText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.minTiny,
    color: COLORS.white,
  },
  resultsBtnContainer: {
    paddingTop: hp(2.2),
  },
  resultsBtn: {
    height: hp(5.2),
    borderRadius: wp(6),
  },
});
