import React from 'react';
import {
  StyleProp,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import { VisitorItemData } from './types';

export interface VisitorEntryCardProps {
  visitor: VisitorItemData;
  onPress?: (visitor: VisitorItemData) => void;
  showDivider?: boolean;
  containerStyle?: StyleProp<ViewStyle>;
}

const getBadgeStyle = (status: VisitorItemData['status']) => {
  switch (status) {
    case 'Exited':
    case 'Inside':
      return {
        bg: COLORS.approvalChipActiveBg,
        text: COLORS.approvalChipActiveText,
      };
    case 'Waiting':
      return {
        bg: COLORS.ownerWaitingBg,
        text: COLORS.ownerWaitingText,
      };
    case 'Expected':
    default:
      return {
        bg: COLORS.approvalAmberBg,
        text: COLORS.approvalAmberText,
      };
  }
};

const VisitorEntryCard: React.FC<VisitorEntryCardProps> = ({
  visitor,
  onPress,
  showDivider = true,
  containerStyle,
}) => {
  const badgeColors = getBadgeStyle(visitor.status);

  return (
    <TouchableOpacity
      activeOpacity={0.75}
      onPress={() => onPress?.(visitor)}
      style={[
        styles.card,
        showDivider && styles.dashedDivider,
        containerStyle,
      ]}
    >
      <View style={styles.topRow}>
        <View style={styles.avatarCircle} />
        <View style={styles.infoColumn}>
          <Text style={styles.nameText}>{visitor.name}</Text>
          <Text style={styles.subText}>
            {visitor.flat} · {visitor.visitorType}
          </Text>
        </View>
        <View style={[styles.badge, { backgroundColor: badgeColors.bg }]}>
          <Text style={[styles.badgeText, { color: badgeColors.text }]}>
            {visitor.status}
          </Text>
        </View>
      </View>

      <Text style={styles.guardText}>Guard: {visitor.guardName}</Text>

      <View style={styles.timeRow}>
        <Text style={styles.timeText}>Entry: {visitor.entryTime}</Text>
        {visitor.exitTime ? (
          <Text style={styles.timeText}>Exit: {visitor.exitTime}</Text>
        ) : null}
      </View>
    </TouchableOpacity>
  );
};

export default VisitorEntryCard;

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
    alignItems: 'center',
  },
  avatarCircle: {
    width: wp(12.5),
    height: wp(12.5),
    borderRadius: wp(6.25),
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    backgroundColor: COLORS.white,
    marginRight: wp(3.5),
  },
  infoColumn: {
    flex: 1,
  },
  nameText: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
  },
  subText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.textSecondary,
    marginTop: hp(0.3),
  },
  badge: {
    paddingHorizontal: wp(3),
    paddingVertical: hp(0.45),
    borderRadius: wp(4),
  },
  badgeText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
  },
  guardText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.charcoalText,
    marginTop: hp(1.4),
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: hp(0.8),
  },
  timeText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.charcoalText,
  },
});
