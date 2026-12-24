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
        const showBadge = typeof count === 'number' && count > 0;

        return (
          <TouchableOpacity
            key={tab.id}
            activeOpacity={0.8}
            onPress={() => onSelectTab(tab.id)}
            style={[
              styles.tabCard,
              isActive ? styles.activeTabCard : styles.inactiveTabCard,
            ]}
          >
            <View style={styles.tabInner}>
              <Text
                style={[
                  styles.tabLabel,
                  isActive ? styles.activeTabLabel : styles.inactiveTabLabel,
                ]}
              >
                {tab.label}
              </Text>
              {showBadge ? (
                <View
                  style={[
                    styles.countBadge,
                    tab.id === 'pending' && styles.pendingCountBadge,
                    isActive && styles.activeCountBadge,
                  ]}
                >
                  <Text
                    style={[
                      styles.countText,
                      tab.id === 'pending' && styles.pendingCountText,
                      isActive && styles.activeCountText,
                    ]}
                  >
                    {count}
                  </Text>
                </View>
              ) : null}
            </View>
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
    gap: wp(2.5),
    width: '100%',
  },
  tabCard: {
    flex: 1,
    height: hp(5.4),
    borderRadius: wp(3.5),
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  tabInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(1.5),
  },
  activeTabCard: {
    backgroundColor: COLORS.applicantMintEnd,
    borderColor: COLORS.applicantMintBorder,
  },
  inactiveTabCard: {
    backgroundColor: COLORS.white,
    borderColor: COLORS.statCardBorder,
    shadowColor: COLORS.shadowBlack,
    shadowOpacity: 0.04,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  tabLabel: {
    fontSize: FONTSIZE.minTiny,
    fontFamily: FONTS.MEDIUM_OUTFIT,
  },
  activeTabLabel: {
    color: COLORS.darkText,
  },
  inactiveTabLabel: {
    color: COLORS.mutedText,
  },
  countBadge: {
    minWidth: wp(5),
    height: wp(5),
    borderRadius: wp(2.5),
    paddingHorizontal: wp(1.2),
    backgroundColor: COLORS.lightGrey,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pendingCountBadge: {
    backgroundColor: COLORS.ownerWaitingBg,
  },
  activeCountBadge: {
    backgroundColor: COLORS.badgeGreenBg,
  },
  countText: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.textSecondary,
  },
  pendingCountText: {
    color: COLORS.ownerWaitingText,
  },
  activeCountText: {
    color: COLORS.greenPrimary,
  },
});
