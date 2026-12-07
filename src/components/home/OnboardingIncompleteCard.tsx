import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import VectorIcon from '../elements/VectorIcon';

export interface OnboardingIncompleteCardProps {
  completionPercentage: number;
  nextStepLabel: string;
  onPress: () => void;
}

const OnboardingIncompleteCard: React.FC<OnboardingIncompleteCardProps> = ({
  completionPercentage,
  nextStepLabel,
  onPress,
}) => {
  const clamped = Math.max(0, Math.min(100, Math.round(completionPercentage)));

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      style={styles.card}
    >
      <View style={styles.topRow}>
        <View style={styles.titleRow}>
          <View style={styles.iconBadge}>
            <VectorIcon
              type="MaterialCommunityIcons"
              name="clipboard-alert-outline"
              size={wp(4.8)}
              color={COLORS.badgeWarningText}
            />
          </View>
          <View style={styles.textContainer}>
            <Text style={styles.title}>Complete society setup</Text>
            <Text style={styles.subtitle}>
              {clamped}% completed · Next: {nextStepLabel}
            </Text>
          </View>
        </View>
        <VectorIcon
          type="Feather"
          name="chevron-right"
          size={wp(5)}
          color={COLORS.badgeWarningText}
        />
      </View>

      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${clamped}%` }]} />
      </View>
    </TouchableOpacity>
  );
};

export default OnboardingIncompleteCard;

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.badgeWarningBg,
    borderRadius: wp(4),
    borderWidth: 1,
    borderColor: COLORS.badgeWarningText,
    paddingHorizontal: wp(4),
    paddingVertical: hp(1.6),
    gap: hp(1.1),
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: wp(2),
  },
  titleRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(3),
  },
  iconBadge: {
    width: wp(9.5),
    height: wp(9.5),
    borderRadius: wp(4.75),
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
  },
  subtitle: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
    marginTop: hp(0.2),
  },
  progressTrack: {
    width: '100%',
    height: hp(0.75),
    borderRadius: wp(2),
    backgroundColor: COLORS.white,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: wp(2),
    backgroundColor: COLORS.badgeWarningText,
  },
});
