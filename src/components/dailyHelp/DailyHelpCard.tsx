import React from 'react';
import {
  Image,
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
import { DailyHelpItemData, DailyHelpStatus } from './types';

export interface DailyHelpCardProps {
  helper: DailyHelpItemData;
  onPress?: (helper: DailyHelpItemData) => void;
  onApprove?: (helper: DailyHelpItemData) => void;
  onReject?: (helper: DailyHelpItemData) => void;
  showDivider?: boolean;
  containerStyle?: StyleProp<ViewStyle>;
}

const STATUS_BADGE_MAP: Record<
  DailyHelpStatus,
  { label: string; bg: string; text: string }
> = {
  pending: {
    label: 'Pending review',
    bg: COLORS.ownerWaitingBg,
    text: COLORS.ownerWaitingText,
  },
  approved: {
    label: 'Active',
    bg: COLORS.approvalChipActiveBg,
    text: COLORS.badgeGreenText,
  },
  rejected: {
    label: 'Rejected',
    bg: COLORS.badgeUrgentBg,
    text: COLORS.badgeUrgentText,
  },
  suspended: {
    label: 'Suspended',
    bg: COLORS.lightGrey,
    text: COLORS.textSecondary,
  },
};

const DailyHelpCard: React.FC<DailyHelpCardProps> = ({
  helper,
  onPress,
  onApprove,
  onReject,
  showDivider = true,
  containerStyle,
}) => {
  const badgeConfig = STATUS_BADGE_MAP[helper.status];

  return (
    <TouchableOpacity
      activeOpacity={0.75}
      onPress={() => onPress?.(helper)}
      style={[
        styles.card,
        showDivider && styles.dashedDivider,
        containerStyle,
      ]}
    >
      <View style={styles.topRow}>
        {helper.profileImage ? (
          <Image
            source={{ uri: helper.profileImage }}
            style={styles.avatarBox}
          />
        ) : (
          <View style={styles.avatarBox} />
        )}

        <View style={styles.infoColumn}>
          <View style={styles.nameBadgeRow}>
            <Text style={styles.nameText} numberOfLines={1}>
              {helper.name}
            </Text>
            <View style={[styles.badge, { backgroundColor: badgeConfig.bg }]}>
              <Text style={[styles.badgeText, { color: badgeConfig.text }]}>
                {badgeConfig.label}
              </Text>
            </View>
          </View>

          <Text style={styles.roleText} numberOfLines={1}>
            {helper.role}
          </Text>
          <Text style={styles.flatsText} numberOfLines={1}>
            Flats: {helper.flats}
          </Text>
        </View>
      </View>

      {helper.status === 'pending' ? (
        <View style={styles.actionsRow}>
          <SubmitButton
            title="Reject"
            variant="outline"
            onPress={() => onReject?.(helper)}
            containerStyle={styles.halfBtnContainer}
            buttonStyle={styles.rejectBtn}
            textStyle={styles.rejectBtnText}
          />
          <SubmitButton
            title="Approve"
            variant="primary"
            onPress={() => onApprove?.(helper)}
            containerStyle={styles.halfBtnContainer}
            buttonStyle={styles.approveBtn}
            textStyle={styles.approveBtnText}
          />
        </View>
      ) : null}
    </TouchableOpacity>
  );
};

export default DailyHelpCard;

const styles = StyleSheet.create({
  card: {
    paddingVertical: hp(2),
    backgroundColor: COLORS.white,
  },
  dashedDivider: {
    borderBottomWidth: 1,
    borderStyle: 'dashed',
    borderColor: COLORS.dashedBorder,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  avatarBox: {
    width: wp(15),
    height: wp(15),
    borderRadius: wp(3),
    backgroundColor: '#E8E8EA',
    marginRight: wp(3.5),
  },
  infoColumn: {
    flex: 1,
  },
  nameBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: wp(2),
  },
  nameText: {
    flex: 1,
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
  },
  badge: {
    paddingHorizontal: wp(3),
    paddingVertical: hp(0.45),
    borderRadius: wp(4),
  },
  badgeText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.vtiny + 1,
  },
  roleText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.textSecondary,
    marginTop: hp(0.35),
  },
  flatsText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.textSecondary,
    marginTop: hp(0.35),
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: wp(3),
    marginTop: hp(1.8),
  },
  halfBtnContainer: {
    flex: 1,
    paddingTop: 0,
  },
  rejectBtn: {
    height: hp(4.8),
    borderRadius: wp(2.8),
    borderColor: COLORS.darkBtn,
  },
  rejectBtnText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.darkText,
  },
  approveBtn: {
    height: hp(4.8),
    borderRadius: wp(2.8),
    backgroundColor: COLORS.darkBtn,
  },
  approveBtnText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.white,
  },
});
