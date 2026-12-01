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
import { ModerationItemData } from './types';

export interface ModerationItemCardProps {
  item: ModerationItemData;
  onPress?: (item: ModerationItemData) => void;
  showDivider?: boolean;
  containerStyle?: StyleProp<ViewStyle>;
}

const ModerationItemCard: React.FC<ModerationItemCardProps> = ({
  item,
  onPress,
  showDivider = true,
  containerStyle,
}) => {
  const isPending = item.status === 'pending';

  return (
    <TouchableOpacity
      activeOpacity={0.75}
      onPress={() => onPress?.(item)}
      style={[
        styles.card,
        showDivider && styles.dashedDivider,
        containerStyle,
      ]}
    >
      <View style={styles.topRow}>
        <Text style={styles.titleText} numberOfLines={2}>
          {item.title}
        </Text>
        <View
          style={[
            styles.badge,
            isPending ? styles.pendingBadge : styles.reviewedBadge,
          ]}
        >
          <Text
            style={[
              styles.badgeText,
              isPending ? styles.pendingBadgeText : styles.reviewedBadgeText,
            ]}
          >
            {isPending ? 'Pending' : 'Reviewed'}
          </Text>
        </View>
      </View>

      <Text style={styles.subtitleText}>{item.subtitle}</Text>

      <View style={styles.bottomRow}>
        <Text style={styles.residentText}>{item.residentLabel}</Text>
        <Text style={styles.timestampText}>{item.timestamp}</Text>
      </View>
    </TouchableOpacity>
  );
};

export default ModerationItemCard;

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
    justifyContent: 'space-between',
    gap: wp(3),
  },
  titleText: {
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
  pendingBadge: {
    backgroundColor: COLORS.ownerWaitingBg,
  },
  reviewedBadge: {
    backgroundColor: COLORS.approvalChipActiveBg,
  },
  badgeText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
  },
  pendingBadgeText: {
    color: COLORS.ownerWaitingText,
  },
  reviewedBadgeText: {
    color: COLORS.approvalChipActiveText,
  },
  subtitleText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.charcoalText,
    marginTop: hp(0.6),
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: hp(1),
  },
  residentText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.textSecondary,
  },
  timestampText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.textSecondary,
  },
});
