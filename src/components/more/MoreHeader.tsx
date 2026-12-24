import React from 'react';
import {
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  StyleProp,
  ViewStyle,
} from 'react-native';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import VectorIcon from '../elements/VectorIcon';

export interface MoreHeaderProps {
  title?: string;
  subtitle?: string;
  onSearchPress?: () => void;
  onNotificationPress?: () => void;
  onProfilePress?: () => void;
  profileImage?: string | null;
  hasUnreadNotification?: boolean;
  isSearchActive?: boolean;
  containerStyle?: StyleProp<ViewStyle>;
}

const MoreHeader: React.FC<MoreHeaderProps> = ({
  title = 'More',
  subtitle = 'All society tools & settings.',
  onSearchPress,
  onNotificationPress,
  onProfilePress,
  profileImage,
  hasUnreadNotification = false,
  isSearchActive = false,
  containerStyle,
}) => {
  return (
    <View style={[styles.headerContainer, containerStyle]}>
      <View style={styles.textContainer}>
        <Text style={styles.titleText}>{title}</Text>
        <Text style={styles.subtitleText}>{subtitle}</Text>
      </View>

      <View style={styles.actionButtonsRow}>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Search tools"
          activeOpacity={0.7}
          onPress={onSearchPress}
          style={[styles.iconBtn, isSearchActive && styles.activeIconBtn]}
        >
          <VectorIcon
            type="Feather"
            name={isSearchActive ? 'x' : 'search'}
            size={wp(5.2)}
            color={COLORS.darkText}
          />
        </TouchableOpacity>

        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Notifications"
          activeOpacity={0.7}
          onPress={onNotificationPress}
          style={[styles.iconBtn, styles.notificationBtn]}
        >
          <VectorIcon
            type="Feather"
            name="bell"
            size={wp(5.2)}
            color={COLORS.darkText}
          />
          {hasUnreadNotification && <View style={styles.unreadDot} />}
        </TouchableOpacity>

        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Profile"
          activeOpacity={0.7}
          onPress={onProfilePress}
          style={[styles.iconBtn, styles.profileBtn]}
        >
          {profileImage ? (
            <Image
              source={{ uri: profileImage }}
              style={styles.profileAvatar}
            />
          ) : (
            <VectorIcon
              type="Feather"
              name="user"
              size={wp(4.8)}
              color={COLORS.darkText}
            />
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default MoreHeader;

const styles = StyleSheet.create({
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    width: '100%',
    paddingVertical: hp(0.8),
  },
  textContainer: {
    flex: 1,
    paddingRight: wp(3),
  },
  titleText: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.l2,
    color: COLORS.darkText,
    letterSpacing: -0.2,
  },
  subtitleText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
    marginTop: hp(0.3),
  },
  actionButtonsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: hp(0.2),
  },
  iconBtn: {
    width: wp(8.5),
    height: wp(8.5),
    borderRadius: wp(4.25),
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeIconBtn: {
    backgroundColor: COLORS.lightGrey,
  },
  notificationBtn: {
    marginLeft: wp(1.5),
    position: 'relative',
  },
  unreadDot: {
    position: 'absolute',
    top: hp(0.6),
    right: wp(1.5),
    width: wp(2),
    height: wp(2),
    borderRadius: wp(1),
    backgroundColor: COLORS.red,
  },
  profileBtn: {
    marginLeft: wp(1.5),
    backgroundColor: COLORS.lightGrey,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    overflow: 'hidden',
  },
  profileAvatar: {
    width: '100%',
    height: '100%',
    borderRadius: wp(4.25),
  },
});
