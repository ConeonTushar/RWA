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
import { EventStatus } from './types';

export interface EventFilterTabsProps {
  activeTab: EventStatus;
  onSelectTab: (tab: EventStatus) => void;
  containerStyle?: StyleProp<ViewStyle>;
}

const TABS: Array<{ id: EventStatus; label: string }> = [
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'past', label: 'Past events' },
];

const EventFilterTabs: React.FC<EventFilterTabsProps> = ({
  activeTab,
  onSelectTab,
  containerStyle,
}) => {
  return (
    <View style={[styles.row, containerStyle]}>
      {TABS.map(tab => {
        const isActive = tab.id === activeTab;
        return (
          <TouchableOpacity
            key={tab.id}
            activeOpacity={0.75}
            onPress={() => onSelectTab(tab.id)}
            style={[
              styles.chip,
              isActive ? styles.activeChip : styles.inactiveChip,
            ]}
          >
            <Text
              style={[
                styles.chipText,
                isActive ? styles.activeChipText : styles.inactiveChipText,
              ]}
            >
              {tab.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

export default EventFilterTabs;

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(2.5),
  },
  chip: {
    paddingHorizontal: wp(4.5),
    paddingVertical: hp(0.85),
    borderRadius: wp(5),
    borderWidth: 1,
  },
  activeChip: {
    backgroundColor: COLORS.approvalChipActiveBg,
    borderColor: 'transparent',
  },
  inactiveChip: {
    backgroundColor: COLORS.white,
    borderColor: COLORS.cardBorder,
  },
  chipText: {
    fontSize: FONTSIZE.xsmall,
    fontFamily: FONTS.REGULAR_OUTFIT,
  },
  activeChipText: {
    color: COLORS.approvalChipActiveText,
    fontFamily: FONTS.MEDIUM_OUTFIT,
  },
  inactiveChipText: {
    color: COLORS.textSecondary,
  },
});
