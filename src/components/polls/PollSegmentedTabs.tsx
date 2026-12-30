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
import { PollStatus } from './types';

export interface PollSegmentedTabsProps {
  activeTab: PollStatus;
  onSelectTab: (tab: PollStatus) => void;
  counts?: Partial<Record<PollStatus, number>>;
  containerStyle?: StyleProp<ViewStyle>;
}

const TABS: Array<{ id: PollStatus; label: string }> = [
  { id: 'active', label: 'Active' },
  { id: 'pending', label: 'Pending' },
  { id: 'closed', label: 'Closed' },
];

const PollSegmentedTabs: React.FC<PollSegmentedTabsProps> = ({
  activeTab,
  onSelectTab,
  counts,
  containerStyle,
}) => {
  return (
    <View style={[styles.row, containerStyle]}>
      {TABS.map(tab => {
        const isActive = tab.id === activeTab;
        const count = counts?.[tab.id];
        const label =
          typeof count === 'number' && count > 0
            ? `${tab.label} (${count})`
            : tab.label;

        return (
          <TouchableOpacity
            key={tab.id}
            activeOpacity={0.75}
            onPress={() => onSelectTab(tab.id)}
            style={[
              styles.tabChip,
              isActive ? styles.activeTabChip : styles.inactiveTabChip,
            ]}
          >
            <Text
              style={[
                styles.tabLabel,
                isActive ? styles.activeTabLabel : styles.inactiveTabLabel,
              ]}
            >
              {label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

export default PollSegmentedTabs;

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(2.2),
    width: '100%',
  },
  tabChip: {
    paddingHorizontal: wp(4.2),
    paddingVertical: hp(0.75),
    borderRadius: wp(5),
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  activeTabChip: {
    backgroundColor: COLORS.approvalChipActiveBg,
    borderColor: 'transparent',
  },
  inactiveTabChip: {
    backgroundColor: COLORS.white,
    borderColor: COLORS.cardBorder,
  },
  tabLabel: {
    fontSize: FONTSIZE.xsmall,
    fontFamily: FONTS.REGULAR_OUTFIT,
  },
  activeTabLabel: {
    color: COLORS.approvalChipActiveText,
    fontFamily: FONTS.MEDIUM_OUTFIT,
  },
  inactiveTabLabel: {
    color: COLORS.textSecondary,
  },
});
