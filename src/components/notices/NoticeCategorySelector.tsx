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
import { NoticeFilterOption } from './types';

export interface NoticeCategorySelectorProps {
  categories: NoticeFilterOption[];
  selectedCategory: NoticeFilterOption | null;
  onSelectCategory: (category: NoticeFilterOption) => void;
  containerStyle?: StyleProp<ViewStyle>;
}

const NoticeCategorySelector: React.FC<NoticeCategorySelectorProps> = ({
  categories,
  selectedCategory,
  onSelectCategory,
  containerStyle,
}) => {
  return (
    <View style={[styles.container, containerStyle]}>
      <Text style={styles.sectionLabel}>Category*</Text>
      <View style={styles.chipsWrapper}>
        {categories.map(category => {
          const isSelected = selectedCategory?.id === category.id;
          return (
            <TouchableOpacity
              key={category.id}
              activeOpacity={0.75}
              onPress={() => onSelectCategory(category)}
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
                {category.name}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

export default NoticeCategorySelector;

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
    backgroundColor: COLORS.approvalChipActiveBg,
    borderColor: COLORS.approvalChipActiveBg,
  },
  chipText: {
    fontSize: FONTSIZE.xsmall,
    fontFamily: FONTS.REGULAR_OUTFIT,
  },
  chipTextDefault: {
    color: COLORS.textSecondary,
  },
  chipTextSelected: {
    color: COLORS.approvalChipActiveText,
    fontFamily: FONTS.MEDIUM_OUTFIT,
  },
});
