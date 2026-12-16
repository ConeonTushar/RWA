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
import { GuardItemData } from './types';

export interface GuardCardProps {
  guard: GuardItemData;
  onPress?: (guard: GuardItemData) => void;
  showDivider?: boolean;
  containerStyle?: StyleProp<ViewStyle>;
}

const GuardCard: React.FC<GuardCardProps> = ({
  guard,
  onPress,
  showDivider = true,
  containerStyle,
}) => {
  return (
    <TouchableOpacity
      activeOpacity={0.75}
      onPress={() => onPress?.(guard)}
      style={[
        styles.card,
        showDivider && styles.dashedDivider,
        containerStyle,
      ]}
    >
      {guard.profileImage ? (
        <Image source={{ uri: guard.profileImage }} style={styles.avatarBox} />
      ) : (
        <View style={styles.avatarBox} />
      )}

      <View style={styles.infoColumn}>
        <View style={styles.topRow}>
          <Text style={styles.nameText}>{guard.name}</Text>
          <View
            style={[
              styles.badge,
              guard.isOnDuty ? styles.onDutyBadge : styles.offDutyBadge,
            ]}
          >
            <Text
              style={[
                styles.badgeText,
                guard.isOnDuty ? styles.onDutyText : styles.offDutyText,
              ]}
            >
              {guard.isOnDuty ? 'On duty' : 'Off duty'}
            </Text>
          </View>
        </View>

        <Text style={styles.codeGateText}>
          {guard.guardCode} · {guard.gate}
        </Text>

        <Text style={styles.shiftText}>
          {guard.shift} shift
          {guard.isOnDuty ? (
            <Text style={styles.activeNowText}> · Active now</Text>
          ) : null}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

export default GuardCard;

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
  avatarBox: {
    width: wp(14),
    height: wp(14),
    borderRadius: wp(3),
    backgroundColor: COLORS.lightGrey,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    marginRight: wp(3.5),
  },
  infoColumn: {
    flex: 1,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: wp(2),
  },
  nameText: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
  },
  badge: {
    paddingHorizontal: wp(3),
    paddingVertical: hp(0.45),
    borderRadius: wp(4),
  },
  onDutyBadge: {
    backgroundColor: COLORS.approvalChipActiveBg,
  },
  offDutyBadge: {
    backgroundColor: COLORS.lightGrey,
  },
  badgeText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
  },
  onDutyText: {
    color: COLORS.approvalChipActiveText,
  },
  offDutyText: {
    color: COLORS.textSecondary,
  },
  codeGateText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.textSecondary,
    marginTop: hp(0.35),
  },
  shiftText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.charcoalText,
    marginTop: hp(0.45),
  },
  activeNowText: {
    color: COLORS.badgeGreenText,
    fontFamily: FONTS.MEDIUM_OUTFIT,
  },
});
