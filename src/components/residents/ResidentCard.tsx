import React from 'react';
import {
  Image,
  StyleProp,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import { ResidentItemData, ResidentStatus } from './types';
import VectorIcon from '../elements/VectorIcon';

export interface ResidentCardProps {
  resident: ResidentItemData;
  onPress?: (resident: ResidentItemData) => void;
  showDivider?: boolean;
  containerStyle?: StyleProp<ViewStyle>;
}

const STATUS_STYLE_MAP: Record<ResidentStatus, { bg: string; text: string }> = {
  Active: {
    bg: COLORS.approvalChipActiveBg,
    text: COLORS.badgeGreenText,
  },
  Pending: {
    bg: COLORS.approvalAmberBg,
    text: COLORS.approvalAmberText,
  },
  Blocked: {
    bg: COLORS.badgeUrgentBg,
    text: COLORS.badgeUrgentText,
  },
};

const ResidentCard: React.FC<ResidentCardProps> = ({
  resident,
  onPress,
  showDivider = true,
  containerStyle,
}) => {
  const statusColors = STATUS_STYLE_MAP[resident.status];

  return (
    <TouchableOpacity
      activeOpacity={0.75}
      onPress={() => onPress?.(resident)}
      style={[styles.card, showDivider && styles.dashedDivider, containerStyle]}
    >
      {resident.profileImage ? (
        <Image
          source={{ uri: resident.profileImage }}
          style={styles.avatarCircle}
        />
      ) : (
        <View style={styles.avatarCircle}>
          <VectorIcon
            type="Feather"
            name="user"
            size={wp(6)}
            color={COLORS.textSecondary}
          />
        </View>
      )}

      <View style={styles.infoColumn}>
        <Text style={styles.nameText} numberOfLines={1}>
          {resident.name}
        </Text>
        <Text style={styles.subtitleText} numberOfLines={1}>
          {resident.flatNumber} · {resident.roleLabel}
        </Text>
      </View>

      <View style={[styles.badge, { backgroundColor: statusColors.bg }]}>
        <Text style={[styles.badgeText, { color: statusColors.text }]}>
          {resident.status}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

export default ResidentCard;

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: hp(2),
    backgroundColor: COLORS.white,
  },
  dashedDivider: {
    borderBottomWidth: 1,
    borderStyle: 'dashed',
    borderColor: COLORS.dashedBorder,
  },
  avatarCircle: {
    width: wp(13.5),
    height: wp(13.5),
    borderRadius: wp(6.75),
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    marginRight: wp(3.5),
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  infoColumn: {
    flex: 1,
    paddingRight: wp(3),
  },
  nameText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
  },
  subtitleText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.textSecondary,
    marginTop: hp(0.35),
  },
  badge: {
    paddingHorizontal: wp(3.5),
    paddingVertical: hp(0.5),
    borderRadius: wp(4),
  },
  badgeText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.vtiny + 1,
  },
});
