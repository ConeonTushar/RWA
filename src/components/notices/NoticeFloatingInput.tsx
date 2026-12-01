import React from 'react';
import {
  KeyboardTypeOptions,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';

export interface NoticeFloatingInputProps {
  label: string;
  value: string;
  onChangeText?: (text: string) => void;
  placeholder?: string;
  required?: boolean;
  multiline?: boolean;
  keyboardType?: KeyboardTypeOptions;
  rightIcon?: React.ReactNode;
  editable?: boolean;
  onPress?: () => void;
  error?: string;
  containerStyle?: StyleProp<ViewStyle>;
}

const NoticeFloatingInput: React.FC<NoticeFloatingInputProps> = ({
  label,
  value,
  onChangeText,
  placeholder,
  required = false,
  multiline = false,
  keyboardType = 'default',
  rightIcon,
  editable = true,
  onPress,
  error,
  containerStyle,
}) => {
  const inputContent = (
    <View
      style={[
        styles.inputBox,
        multiline ? styles.multilineBox : styles.singleLineBox,
        error ? styles.errorBorder : undefined,
      ]}
    >
      {onPress && !editable ? (
        <Text
          style={[
            styles.pressableText,
            !value && styles.placeholderText,
          ]}
          numberOfLines={1}
        >
          {value || placeholder}
        </Text>
      ) : (
        <TextInput
          style={[styles.input, multiline && styles.multilineInput]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={COLORS.placeholder}
          multiline={multiline}
          keyboardType={keyboardType}
          editable={editable}
          textAlignVertical={multiline ? 'top' : 'center'}
        />
      )}
      {rightIcon ? <View style={styles.rightIcon}>{rightIcon}</View> : null}
    </View>
  );

  return (
    <View style={[styles.wrapper, containerStyle]}>
      <View style={styles.labelBadge}>
        <Text style={styles.labelText}>
          {label}
          {required ? '*' : ''}
        </Text>
      </View>

      {onPress ? (
        <TouchableOpacity activeOpacity={0.75} onPress={onPress}>
          {inputContent}
        </TouchableOpacity>
      ) : (
        inputContent
      )}

      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
};

export default NoticeFloatingInput;

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    position: 'relative',
    paddingTop: hp(1),
  },
  labelBadge: {
    position: 'absolute',
    top: 0,
    left: wp(3.5),
    zIndex: 2,
    backgroundColor: COLORS.white,
    paddingHorizontal: wp(1.5),
  },
  labelText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.inputBorder,
    borderRadius: wp(3.5),
    paddingHorizontal: wp(4),
    backgroundColor: COLORS.white,
  },
  singleLineBox: {
    height: hp(6.2),
  },
  multilineBox: {
    minHeight: hp(13),
    alignItems: 'flex-start',
    paddingVertical: hp(1.4),
  },
  errorBorder: {
    borderColor: COLORS.red,
  },
  input: {
    flex: 1,
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
    paddingVertical: 0,
  },
  multilineInput: {
    minHeight: hp(10),
    textAlignVertical: 'top',
  },
  pressableText: {
    flex: 1,
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
  },
  placeholderText: {
    color: COLORS.placeholder,
  },
  rightIcon: {
    marginLeft: wp(2),
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.red,
    marginTop: hp(0.5),
    marginLeft: wp(1),
  },
});
