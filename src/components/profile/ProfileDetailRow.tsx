import React from 'react';
import {
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';

export interface ProfileDetailRowProps {
  label: string;
  value: string;
  containerStyle?: StyleProp<ViewStyle>;
}

const ProfileDetailRow: React.FC<ProfileDetailRowProps> = ({
  label,
  value,
  containerStyle,
}) => {
  return (
    <View style={[styles.row, containerStyle]}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value || '-'}</Text>
    </View>
  );
};

export default ProfileDetailRow;

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingVertical: hp(1.35),
  },
  label: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.minSmall,
    color: COLORS.textSecondary,
    flexShrink: 0,
    maxWidth: '46%',
  },
  value: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.minSmall,
    color: COLORS.darkText,
    flex: 1,
    textAlign: 'right',
    marginLeft: wp(4),
    lineHeight: hp(2.4),
  },
});
