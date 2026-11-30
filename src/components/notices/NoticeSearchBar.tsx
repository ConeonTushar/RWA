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

export interface NoticeSearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  onFilterPress?: () => void;
  isFilterActive?: boolean;
  containerStyle?: StyleProp<ViewStyle>;
}

const NoticeSearchBar: React.FC<NoticeSearchBarProps> = ({
  value,
  onChangeText,
  placeholder = 'Search notices',
  onFilterPress,
  isFilterActive = false,
  containerStyle,
}) => {
  return (
    <View style={[styles.container, containerStyle]}>
      <VectorIcon
        type="Feather"
        name="search"
        size={wp(4.6)}
        color={COLORS.textSecondary}
        style={styles.searchIcon}
      />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={COLORS.textSecondary}
        style={styles.input}
        returnKeyType="search"
        clearButtonMode="while-editing"
      />
      {value.length > 0 && (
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
      )}
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel="Filter notices"
        activeOpacity={0.7}
        onPress={onFilterPress}
        style={styles.filterBtn}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <VectorIcon
          type="Feather"
          name="sliders"
          size={wp(4.5)}
          color={isFilterActive ? COLORS.greenPrimary : COLORS.darkText}
        />
      </TouchableOpacity>
    </View>
  );
};

export default NoticeSearchBar;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.lightGrey,
    borderRadius: wp(7),
    paddingHorizontal: wp(4),
    height: hp(5.6),
    width: '100%',
  },
  searchIcon: {
    marginRight: wp(2.5),
  },
  input: {
    flex: 1,
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
    paddingVertical: 0,
  },
  clearBtn: {
    paddingHorizontal: wp(1.5),
  },
  filterBtn: {
    paddingLeft: wp(2),
    alignItems: 'center',
    justifyContent: 'center',
  },
});
