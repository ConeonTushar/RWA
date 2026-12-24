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

export interface ProfileScreenHeaderProps {
  title: string;
  onBackPress: () => void;
  onEditPress?: () => void;
  editLabel?: string;
  containerStyle?: StyleProp<ViewStyle>;
}

const ProfileScreenHeader: React.FC<ProfileScreenHeaderProps> = ({
  title,
  onBackPress,
  onEditPress,
  editLabel = 'Edit',
  containerStyle,
}) => {
  return (
    <View style={[styles.header, containerStyle]}>
      <View style={styles.leftGroup}>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={`Back from ${title}`}
          activeOpacity={0.7}
          onPress={onBackPress}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          style={styles.backBtn}
        >
          <VectorIcon
            type="Feather"
            name="chevron-left"
            size={wp(6)}
            color={COLORS.darkText}
          />
        </TouchableOpacity>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
      </View>

      {onEditPress ? (
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={`${editLabel} ${title}`}
          activeOpacity={0.8}
          onPress={onEditPress}
          style={styles.editBtn}
        >
          <Text style={styles.editBtnText}>{editLabel}</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
};

export default ProfileScreenHeader;

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: wp(5),
    paddingBottom: hp(1.6),
    backgroundColor: COLORS.white,
  },
  leftGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    paddingRight: wp(3),
  },
  backBtn: {
    marginRight: wp(2.5),
    paddingVertical: hp(0.4),
  },
  title: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.l2,
    color: COLORS.darkText,
    flexShrink: 1,
  },
  editBtn: {
    backgroundColor: COLORS.darkBtn,
    paddingHorizontal: wp(4.8),
    paddingVertical: hp(0.85),
    borderRadius: wp(5),
  },
  editBtnText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.minTiny,
    color: COLORS.white,
  },
});
