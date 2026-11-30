import React from 'react';
import {
  StyleProp,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import VectorIcon from '../elements/VectorIcon';

export interface EventSearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  containerStyle?: StyleProp<ViewStyle>;
}

const EventSearchBar: React.FC<EventSearchBarProps> = ({
  value,
  onChangeText,
  placeholder = 'Search events',
  containerStyle,
}) => {
  return (
    <View style={[styles.container, containerStyle]}>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={COLORS.textSecondary}
        style={styles.input}
        returnKeyType="search"
      />
      {value.length > 0 ? (
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Clear search"
          onPress={() => onChangeText('')}
          style={styles.clearBtn}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <VectorIcon
            type="Feather"
            name="x"
            size={wp(4)}
            color={COLORS.textSecondary}
          />
        </TouchableOpacity>
      ) : null}
      <VectorIcon
        type="Feather"
        name="search"
        size={wp(4.6)}
        color={COLORS.darkText}
      />
    </View>
  );
};

export default EventSearchBar;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.lightGrey,
    borderRadius: wp(7),
    paddingHorizontal: wp(4.5),
    height: hp(5.6),
    width: '100%',
  },
  input: {
    flex: 1,
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
    paddingVertical: 0,
  },
  clearBtn: {
    paddingHorizontal: wp(2),
  },
});
