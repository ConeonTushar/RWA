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

export interface NoticeHeaderProps {
  title: string;
  onBackPress?: () => void;
  showAddButton?: boolean;
  onAddPress?: () => void;
  rightComponent?: React.ReactNode;
  containerStyle?: StyleProp<ViewStyle>;
}

const NoticeHeader: React.FC<NoticeHeaderProps> = ({
  title,
  onBackPress,
  showAddButton = false,
  onAddPress,
  rightComponent,
  containerStyle,
}) => {
  return (
    <View style={[styles.container, containerStyle]}>
      <View style={styles.leftRow}>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Go back"
          activeOpacity={0.7}
          onPress={onBackPress}
          style={styles.backBtn}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <VectorIcon
            type="Feather"
            name="chevron-left"
            size={wp(5.8)}
            color={COLORS.darkText}
          />
        </TouchableOpacity>
        <Text style={styles.titleText}>{title}</Text>
      </View>

      {rightComponent ? (
        rightComponent
      ) : showAddButton ? (
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Create notice"
          activeOpacity={0.7}
          onPress={onAddPress}
          style={styles.addBtn}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <VectorIcon
            type="Feather"
            name="plus"
            size={wp(5.8)}
            color={COLORS.darkText}
          />
        </TouchableOpacity>
      ) : null}
    </View>
  );
};

export default NoticeHeader;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: hp(1.2),
    width: '100%',
  },
  leftRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  backBtn: {
    marginRight: wp(2.5),
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleText: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.l2,
    color: COLORS.darkText,
  },
  addBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingLeft: wp(2),
  },
});
