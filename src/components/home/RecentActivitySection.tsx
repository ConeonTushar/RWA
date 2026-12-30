import React from 'react';
import { StyleSheet, View, StyleProp, ViewStyle, Text } from 'react-native';
import { hp, wp } from '../../utils/helper';
import RecentActivityItem, { ActivityItem } from './RecentActivityItem';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';

export interface RecentActivitySectionProps {
  title?: string;
  activities?: ActivityItem[];
  emptyMessage?: string;
  onItemPress?: (item: ActivityItem) => void;
  containerStyle?: StyleProp<ViewStyle>;
}

const RecentActivitySection: React.FC<RecentActivitySectionProps> = ({
  title = 'RECENT ACTIVITY',
  activities = [],
  emptyMessage = 'No recent activity found.',
  onItemPress,
  containerStyle,
}) => {
  return (
    <View style={[styles.container, containerStyle]}>
      {title ? <Text style={styles.sectionTitle}>{title}</Text> : null}
      {activities.length === 0 ? (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyText}>{emptyMessage}</Text>
        </View>
      ) : (
        activities.map((item, index) => (
          <RecentActivityItem
            key={item.id}
            activity={item}
            showDivider={index < activities.length - 1}
            onPress={
              item.onPress || onItemPress
                ? () => (item.onPress ? item.onPress() : onItemPress?.(item))
                : undefined
            }
          />
        ))
      )}
    </View>
  );
};

export default RecentActivitySection;

const styles = StyleSheet.create({
  container: {
    width: '100%',
    paddingTop: hp(0.5),
  },
  sectionTitle: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.textSecondary,
    letterSpacing: 0.9,
    textTransform: 'uppercase',
    marginBottom: hp(1.2),
  },
  emptyBox: {
    paddingVertical: hp(2),
    paddingHorizontal: wp(3),
    borderRadius: wp(3),
    alignItems: 'center',
  },
  emptyText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.minTiny,
    color: COLORS.placeholder,
  },
});
