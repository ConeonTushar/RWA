import React, { useCallback } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { COLORS, FONTS, FONTSIZE } from '../../../../utils/font';
import { hp, wp } from '../../../../utils/helper';
import { useAppDispatch, useAppSelector } from '../../../../stores/hooks';
import { fetchOnboardingProgress } from '../../Services/Auth.slices';
import { selectOnboardingProgress } from '../../Services/Auth.selector';

interface OnboardingProgressBarProps {
  fallbackPercentage?: number;
}

const OnboardingProgressBar: React.FC<OnboardingProgressBarProps> = ({
  fallbackPercentage = 0,
}) => {
  const dispatch = useAppDispatch();
  const onboardingProgress = useAppSelector(selectOnboardingProgress);

  useFocusEffect(
    useCallback(() => {
      dispatch(fetchOnboardingProgress());
    }, [dispatch]),
  );

  const progressData =
    onboardingProgress?.data?.data ??
    onboardingProgress?.data ??
    onboardingProgress;

  const rawPercentage = progressData?.completionPercentage;
  const completionPercentage =
    typeof rawPercentage === 'number' && !Number.isNaN(rawPercentage)
      ? Math.max(0, Math.min(100, Math.round(rawPercentage)))
      : fallbackPercentage;

  const completedSteps = Array.isArray(progressData?.completedSteps)
    ? progressData.completedSteps.length
    : null;
  const pendingSteps = Array.isArray(progressData?.pendingSteps)
    ? progressData.pendingSteps.length
    : null;
  const totalSteps =
    completedSteps !== null && pendingSteps !== null
      ? completedSteps + pendingSteps
      : null;
  const currentStep = progressData?.currentStep;

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.label}>
          {currentStep && totalSteps
            ? `Setup progress · Step ${currentStep} of ${totalSteps}`
            : 'Setup progress'}
        </Text>
        <Text style={styles.percentageText}>{completionPercentage}%</Text>
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${completionPercentage}%` }]} />
      </View>
    </View>
  );
};

export default OnboardingProgressBar;

const styles = StyleSheet.create({
  container: {
    marginTop: hp(1.2),
    marginBottom: hp(1.4),
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: hp(0.6),
  },
  label: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
  },
  percentageText: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.primary,
  },
  track: {
    width: '100%',
    height: hp(0.8),
    borderRadius: wp(2),
    backgroundColor: COLORS.lightGrey,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: wp(2),
    backgroundColor: COLORS.primary,
  },
});
