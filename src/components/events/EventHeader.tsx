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

export interface EventHeaderProps {
  title: string;
  subtitle?: string;
  onBackPress?: () => void;
  showNotificationButton?: boolean;
  onNotificationPress?: () => void;
  showEditButton?: boolean;
  onEditPress?: () => void;
  containerStyle?: StyleProp<ViewStyle>;
}

const EventHeader: React.FC<EventHeaderProps> = ({
  title,
  subtitle,
  onBackPress,
  showNotificationButton = false,
  onNotificationPress,
  showEditButton = false,
  onEditPress,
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
        <View style={styles.titleBlock}>
          <Text style={styles.titleText}>{title}</Text>
          {subtitle ? (
            <Text style={styles.subtitleText}>{subtitle}</Text>
          ) : null}
        </View>
      </View>

      <View style={styles.rightRow}>
        {showEditButton ? (
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Edit event"
            activeOpacity={0.7}
            onPress={onEditPress}
            style={styles.iconBtn}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <VectorIcon
              type="Feather"
              name="edit-2"
              size={wp(4.8)}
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

export default EventHeader;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
  titleBlock: {
    flex: 1,
  },
  titleText: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.l2,
    color: COLORS.darkText,
  },
  subtitleText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.textSecondary,
    marginTop: hp(0.15),
  },
  rightRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingLeft: wp(2),
  },
});
