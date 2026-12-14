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
import { NoticeCategory, NoticeItemData } from './types';

export interface NoticeCardProps {
  item: NoticeItemData;
  onPress?: (item: NoticeItemData) => void;
  showDivider?: boolean;
  containerStyle?: StyleProp<ViewStyle>;
}

const getCategoryBadgeStyle = (category: NoticeCategory) => {
  switch (category) {
    case 'Emergency':
      return {
        bg: COLORS.badgeUrgentBg,
        text: COLORS.badgeUrgentText,
      };
    case 'Event':
      return {
        bg: COLORS.approvalAmberBg,
        text: COLORS.approvalAmberText,
      };
    case 'Maintenance':
    case 'Meeting':
    case 'General':
    default:
      return {
        bg: COLORS.approvalChipActiveBg,
        text: COLORS.approvalChipActiveText,
      };
  }
};

const NoticeCard: React.FC<NoticeCardProps> = ({
  item,
  onPress,
  showDivider = true,
  containerStyle,
}) => {
  const badgeColors = getCategoryBadgeStyle(item.category);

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
        <View style={styles.badgesRow}>
          {item.status === 'scheduled' && (
            <View style={[styles.badge, styles.scheduledBadge]}>
              <Text style={[styles.badgeText, styles.scheduledBadgeText]}>
                Scheduled
              </Text>
            </View>
          )}
          <View style={[styles.badge, { backgroundColor: badgeColors.bg }]}>
            <Text style={[styles.badgeText, { color: badgeColors.text }]}>
              {item.category}
            </Text>
          </View>
        </View>
      </View>

      <Text style={styles.audienceText}>{item.audience}</Text>

      <Text style={styles.metaText}>
        {item.dateLabel}
        {item.status === 'published' ? ` · ${item.readsCount} reads` : ''}
      </Text>
    </TouchableOpacity>
  );
};

export default NoticeCard;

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
  badgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(1.5),
  },
  badge: {
    paddingHorizontal: wp(3),
    paddingVertical: hp(0.45),
    borderRadius: wp(4),
  },
  scheduledBadge: {
    backgroundColor: COLORS.approvalAmberBg,
  },
  scheduledBadgeText: {
    color: COLORS.approvalAmberText,
  },
  badgeText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
  },
  audienceText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
    marginTop: hp(0.6),
  },
  metaText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.charcoalText,
    marginTop: hp(0.8),
  },
});
