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
import { BroadcastOptionItem } from './types';

export interface BroadcastTypeSelectorProps {
  types: BroadcastOptionItem[];
  selectedType: BroadcastOptionItem | null;
  onSelectType: (type: BroadcastOptionItem) => void;
  containerStyle?: StyleProp<ViewStyle>;
}

const BroadcastTypeSelector: React.FC<BroadcastTypeSelectorProps> = ({
  types,
  selectedType,
  onSelectType,
  containerStyle,
}) => {
  return (
    <View style={[styles.container, containerStyle]}>
      <Text style={styles.sectionLabel}>Broadcast Type*</Text>
      <View style={styles.chipsWrapper}>
        {types.map(type => {
          const isSelected = selectedType?.key === type.key;
          return (
            <TouchableOpacity
              key={type.key}
              activeOpacity={0.75}
              onPress={() => onSelectType(type)}
              style={[
                styles.chip,
                isSelected ? styles.chipSelected : styles.chipDefault,
              ]}
            >
              <Text
                style={[
                  styles.chipText,
                  isSelected ? styles.chipTextSelected : styles.chipTextDefault,
                ]}
              >
                {type.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

export default BroadcastTypeSelector;

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  sectionLabel: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.tiny,
    color: COLORS.darkText,
    marginBottom: hp(1.2),
  },
  chipsWrapper: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: wp(2.5),
  },
  chip: {
    paddingHorizontal: wp(4.5),
    paddingVertical: hp(0.95),
    borderRadius: wp(5),
    borderWidth: 1,
  },
  chipDefault: {
    backgroundColor: COLORS.white,
    borderColor: COLORS.cardBorder,
  },
  chipSelected: {
    backgroundColor: COLORS.badgeUrgentBg,
    borderColor: COLORS.badgeUrgentBg,
  },
  chipText: {
    fontSize: FONTSIZE.xsmall,
    fontFamily: FONTS.REGULAR_OUTFIT,
  },
  chipTextDefault: {
    color: COLORS.textSecondary,
  },
  chipTextSelected: {
    color: COLORS.badgeUrgentText,
    fontFamily: FONTS.MEDIUM_OUTFIT,
  },
});
