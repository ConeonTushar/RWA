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

export interface PollHeaderProps {
  title: string;
  onBackPress?: () => void;
  showSearchButton?: boolean;
  onSearchPress?: () => void;
  showNotificationButton?: boolean;
  onNotificationPress?: () => void;
  containerStyle?: StyleProp<ViewStyle>;
}

const PollHeader: React.FC<PollHeaderProps> = ({
  title,
  onBackPress,
  showSearchButton = false,
  onSearchPress,
  showNotificationButton = false,
  onNotificationPress,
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

      <View style={styles.rightRow}>
        {showSearchButton ? (
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Search polls"
            activeOpacity={0.7}
            onPress={onSearchPress}
            style={styles.iconBtn}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <VectorIcon
              type="Feather"
              name="search"
              size={wp(5)}
              color={COLORS.darkText}
            />
          </TouchableOpacity>
        ) : null}

        {showNotificationButton ? (
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Notifications"
            activeOpacity={0.7}
            onPress={onNotificationPress}
            style={styles.iconBtn}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <VectorIcon
              type="Feather"
              name="bell"
              size={wp(5)}
              color={COLORS.darkText}
            />
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
  );
};

export default PollHeader;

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
  rightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(4),
  },
  iconBtn: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
