import React from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  StyleProp,
  ViewStyle,
} from 'react-native';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp } from '../../utils/helper';

export interface ApprovalSectionHeaderProps {
  title: string;
  onViewAllPress?: () => void;
  viewAllLabel?: string;
  containerStyle?: StyleProp<ViewStyle>;
}

const ApprovalSectionHeader: React.FC<ApprovalSectionHeaderProps> = ({
  title,
  onViewAllPress,
  viewAllLabel = 'View all',
  containerStyle,
}) => {
  return (
    <View style={[styles.container, containerStyle]}>
      <Text style={styles.titleText}>{title.toUpperCase()}</Text>
      {onViewAllPress ? (
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={onViewAllPress}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Text style={styles.viewAllText}>{viewAllLabel}</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
};

export default ApprovalSectionHeader;

const styles = StyleSheet.create({
  container: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: hp(0.8),
  },
  titleText: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.darkText,
    letterSpacing: 0.8,
  },
  viewAllText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.minTiny,
    color: COLORS.black,
  },
});
