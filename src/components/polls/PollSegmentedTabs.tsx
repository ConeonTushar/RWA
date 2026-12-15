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
  containerStyle?: StyleProp<ViewStyle>;
}

const TABS: Array<{ id: PollStatus; label: string }> = [
  { id: 'active', label: 'Active Polls' },
  { id: 'closed', label: 'Closed Polls' },
];

const PollSegmentedTabs: React.FC<PollSegmentedTabsProps> = ({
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
            activeOpacity={0.8}
            onPress={() => onSelectTab(tab.id)}
            style={[
              styles.tabCard,
              isActive ? styles.activeTabCard : styles.inactiveTabCard,
            ]}
          >
            <Text
              style={[
                styles.tabLabel,
                isActive ? styles.activeTabLabel : styles.inactiveTabLabel,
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

export default PollSegmentedTabs;

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(3),
    width: '100%',
  },
  tabCard: {
    flex: 1,
    height: hp(5.6),
    borderRadius: wp(3.5),
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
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
});
