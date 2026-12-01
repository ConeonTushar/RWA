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
import VectorIcon from '../elements/VectorIcon';

export interface PollCheckboxOption<T extends string> {
  id: T;
  label: string;
}

export interface PollCheckboxGroupProps<T extends string> {
  title: string;
  options: PollCheckboxOption<T>[];
  selectedValue: T;
  onSelect: (value: T) => void;
  containerStyle?: StyleProp<ViewStyle>;
}

function PollCheckboxGroup<T extends string>({
  title,
  options,
  selectedValue,
  onSelect,
  containerStyle,
}: PollCheckboxGroupProps<T>) {
  return (
    <View style={[styles.container, containerStyle]}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.list}>
        {options.map(option => {
          const isChecked = option.id === selectedValue;
          return (
            <TouchableOpacity
              key={option.id}
              activeOpacity={0.7}
              onPress={() => onSelect(option.id)}
              style={styles.row}
            >
              <View
                style={[
                  styles.checkbox,
                  isChecked ? styles.checkboxChecked : styles.checkboxUnchecked,
                ]}
              >
                {isChecked ? (
                  <VectorIcon
                    type="Feather"
                    name="check"
                    size={wp(3.2)}
                    color={COLORS.white}
                  />
                ) : null}
              </View>
              <Text style={styles.optionLabel}>{option.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

export default PollCheckboxGroup;

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  sectionTitle: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.tiny,
    color: COLORS.darkText,
    marginBottom: hp(1.2),
  },
  list: {
    gap: hp(1.4),
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkbox: {
    width: wp(4.8),
    height: wp(4.8),
    borderRadius: wp(1.1),
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: wp(3.2),
  },
  checkboxChecked: {
    backgroundColor: COLORS.darkBtn,
    borderWidth: 1,
    borderColor: COLORS.darkBtn,
  },
  checkboxUnchecked: {
    backgroundColor: COLORS.white,
    borderWidth: 1.2,
    borderColor: COLORS.textSecondary,
  },
  optionLabel: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
  },
});
