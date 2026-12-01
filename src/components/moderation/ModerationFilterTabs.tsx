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
import { ModerationFilter } from './types';

export interface ModerationFilterTabsProps {
  activeFilter: ModerationFilter;
  onSelectFilter: (filter: ModerationFilter) => void;
  containerStyle?: StyleProp<ViewStyle>;
}

const FILTERS: Array<{ id: ModerationFilter; label: string }> = [
  { id: 'pending', label: 'Pending' },
  { id: 'reviewed', label: 'Reviewed' },
  { id: 'all', label: 'All' },
];

const ModerationFilterTabs: React.FC<ModerationFilterTabsProps> = ({
  activeFilter,
  onSelectFilter,
  containerStyle,
}) => {
  return (
    <View style={[styles.row, containerStyle]}>
      {FILTERS.map(filter => {
        const isActive = filter.id === activeFilter;
        return (
          <TouchableOpacity
            key={filter.id}
            activeOpacity={0.75}
            onPress={() => onSelectFilter(filter.id)}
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
              {filter.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

export default ModerationFilterTabs;

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(2.2),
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
