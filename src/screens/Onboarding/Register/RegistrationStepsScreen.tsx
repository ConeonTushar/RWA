import React, { useCallback, useMemo, useState } from 'react';
import {
  Image,
  Platform,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  RouteProp,
  useFocusEffect,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { COLORS, FONTS, FONTSIZE } from '../../../utils/font';
import { hp, textScale, vs, wp } from '../../../utils/helper';
import { IMAGES } from '../../../assets/Images';
import {
  MAIN_TAB_NAVIGATOR,
  REGISTRATION_STEPS_SCREEN,
} from '../../../navigations/url';
import { SCREENPARAMS } from '../../../navigations/types';
import SubmitButton from '../../../components/elements/SubmitButton';
import VectorIcon from '../../../components/elements/VectorIcon';
import { useAppDispatch, useAppSelector } from '../../../stores/hooks';
import { fetchOnboardingProgress } from '../Services/Auth.slices';
import {
  selectAuthLoading,
  selectOnboardingProgress,
} from '../Services/Auth.selector';
import { selectCreatedSocietyId } from './Services/SocietyRegister.selector';
import {
  getRegistrationStepsStatus,
  RegistrationStepItem,
} from '../Services/onboardingProgressHelper';

type RegistrationStepsRouteProp = RouteProp<
  SCREENPARAMS,
  typeof REGISTRATION_STEPS_SCREEN
>;
type RegistrationStepsNavigationProp = NativeStackNavigationProp<SCREENPARAMS>;

const RegistrationStepsScreen = () => {
  const navigation = useNavigation<RegistrationStepsNavigationProp>();
  const route = useRoute<RegistrationStepsRouteProp>();
  const dispatch = useAppDispatch();

  const onboardingProgress = useAppSelector(selectOnboardingProgress);
  const loading = useAppSelector(selectAuthLoading);
  const storedSocietyId = useAppSelector(selectCreatedSocietyId);
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      dispatch(fetchOnboardingProgress());
    }, [dispatch]),
  );

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await dispatch(fetchOnboardingProgress()).unwrap();
    } catch {
      // Ignore refresh errors; existing progress remains visible
    } finally {
      setRefreshing(false);
    }
  }, [dispatch]);

  const { steps, completedCount, totalSteps, destination } = useMemo(
    () => getRegistrationStepsStatus(onboardingProgress),
    [onboardingProgress],
  );

  const activeSocietyId =
    route.params?.societyId ?? destination.societyId ?? storedSocietyId;

  const navigateToStep = useCallback(
    (screen: string, requiresSocietyId: boolean) => {
      if (requiresSocietyId && activeSocietyId !== undefined) {
        navigation.navigate(screen as any, { societyId: activeSocietyId });
      } else {
        navigation.navigate(screen as any);
      }
    },
    [activeSocietyId, navigation],
  );

  const handleStepPress = useCallback(
    (step: RegistrationStepItem) => {
      navigateToStep(step.screen, step.requiresSocietyId);
    },
    [navigateToStep],
  );

  const handlePrimaryAction = useCallback(() => {
    if (destination.isCompleted) {
      navigation.reset({
        index: 0,
        routes: [{ name: MAIN_TAB_NAVIGATOR }],
      });
      return;
    }

    const nextStep =
      steps.find(step => step.status === 'current') ??
      steps.find(step => step.status === 'pending') ??
      steps[0];

    if (nextStep) {
      navigateToStep(nextStep.screen, nextStep.requiresSocietyId);
    }
  }, [destination.isCompleted, navigateToStep, navigation, steps]);

  const completionPercentage = destination.completionPercentage;

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle="dark-content"
        {...(Platform.OS === 'android'
          ? { backgroundColor: COLORS.white }
          : {})}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing || (loading && !onboardingProgress)}
            onRefresh={handleRefresh}
            tintColor={COLORS.primary}
          />
        }
      >
        <View style={styles.topSection}>
          {/* Header Bar */}
          <View style={styles.headerBar}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => navigation.goBack()}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
              activeOpacity={0.7}
            >
              <Image
                source={IMAGES.backArrow}
                style={styles.backIcon}
                resizeMode="contain"
              />
            </TouchableOpacity>
          </View>

          {/* Title & Subtitle */}
          <View style={styles.textContainer}>
            <Text style={styles.title}>Registration steps</Text>
            <Text style={styles.subtitle}>
              Complete all 6 steps to finish setting up your society. Tap any
              step below to jump right in.
            </Text>
          </View>

          {/* Overall Progress Summary Card */}
          <View style={styles.summaryCard}>
            <View style={styles.summaryHeaderRow}>
              <View>
                <Text style={styles.summaryTitle}>
                  {destination.isCompleted
                    ? 'All steps completed'
                    : `${completedCount} of ${totalSteps} steps completed`}
                </Text>
                <Text style={styles.summarySubtitle}>
                  {destination.isCompleted
                    ? 'Your society registration is ready.'
                    : `Next up: ${destination.nextStepLabel}`}
                </Text>
              </View>
              <View style={styles.percentagePill}>
                <Text style={styles.percentageText}>
                  {completionPercentage}%
                </Text>
              </View>
            </View>
            <View style={styles.progressTrack}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${completionPercentage}%` },
                  destination.isCompleted && styles.progressFillComplete,
                ]}
              />
            </View>
          </View>

          {/* 6 Registration Steps List */}
          <View style={styles.stepsList}>
            {steps.map((step, index) => {
              const isCompleted = step.status === 'completed';
              const isCurrent = step.status === 'current';
              const isPreviousCompleted =
                index === 0 || steps[index - 1].status === 'completed';
              const isDisabled = !isCompleted && !isPreviousCompleted;

              return (
                <TouchableOpacity
                  key={step.key}
                  disabled={isDisabled}
                  style={[
                    styles.stepCard,
                    isCurrent && styles.stepCardCurrent,
                    isCompleted && styles.stepCardCompleted,
                    isDisabled && styles.stepCardDisabled,
                  ]}
                  activeOpacity={0.82}
                  onPress={() => handleStepPress(step)}
                >
                  <View
                    style={[
                      styles.stepIconWrap,
                      isCompleted && styles.stepIconWrapCompleted,
                      isCurrent && styles.stepIconWrapCurrent,
                    ]}
                  >
                    {isCompleted ? (
                      <VectorIcon
                        type="Feather"
                        name="check"
                        size={wp(4.6)}
                        color={COLORS.badgeGreenText}
                      />
                    ) : (
                      <VectorIcon
                        type="Feather"
                        name={step.iconName}
                        size={wp(4.5)}
                        color={
                          isCurrent ? COLORS.primary : COLORS.textSecondary
                        }
                      />
                    )}
                  </View>

                  <View style={styles.stepContent}>
                    <View style={styles.stepTitleRow}>
                      <Text style={styles.stepNumberLabel}>
                        Step {step.stepNumber}
                      </Text>
                      <View
                        style={[
                          styles.statusBadge,
                          isCompleted && styles.statusBadgeCompleted,
                          isCurrent && styles.statusBadgeCurrent,
                        ]}
                      >
                        <Text
                          style={[
                            styles.statusBadgeText,
                            isCompleted && styles.statusBadgeTextCompleted,
                            isCurrent && styles.statusBadgeTextCurrent,
                          ]}
                        >
                          {isCompleted
                            ? 'Completed'
                            : isCurrent
                            ? 'Next'
                            : isDisabled
                            ? 'Locked'
                            : 'Pending'}
                        </Text>
                      </View>
                    </View>

                    <Text style={styles.stepTitle}>{step.title}</Text>
                    <Text style={styles.stepDescription}>
                      {step.description}
                    </Text>
                  </View>

                  <VectorIcon
                    type="Feather"
                    name={isDisabled ? 'lock' : 'chevron-right'}
                    size={isDisabled ? wp(4.2) : wp(4.8)}
                    color={isCurrent ? COLORS.primary : COLORS.placeholder}
                  />
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={styles.footerButtonWrap}>
          <SubmitButton
            title={
              destination.isCompleted ? 'Go to Dashboard' : 'Continue Setup'
            }
            onPress={handlePrimaryAction}
          />
        </View>
      </ScrollView>
    </View>
  );
};

export default RegistrationStepsScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'space-between',
    paddingHorizontal: wp(6),
    paddingBottom: vs(20),
  },
  topSection: {
    width: '100%',
  },
  headerBar: {
    paddingTop: vs(8),
    paddingBottom: vs(8),
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    width: vs(36),
    height: vs(36),
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  backIcon: {
    width: vs(20),
    height: vs(20),
  },
  textContainer: {
    marginTop: vs(4),
    marginBottom: vs(16),
  },
  title: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.l2,
    color: COLORS.darkText,
    marginBottom: vs(4),
  },
  subtitle: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.minTiny,
    color: COLORS.textSecondary,
    lineHeight: textScale(16),
  },
  summaryCard: {
    backgroundColor: COLORS.lightGrey,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.inputBorder,
    paddingHorizontal: wp(4),
    paddingVertical: hp(1.8),
    marginBottom: vs(16),
  },
  summaryHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: hp(1.2),
  },
  summaryTitle: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
  },
  summarySubtitle: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
    marginTop: hp(0.2),
  },
  percentagePill: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.inputBorder,
    paddingHorizontal: wp(3),
    paddingVertical: hp(0.5),
  },
  percentageText: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.primary,
  },
  progressTrack: {
    width: '100%',
    height: hp(0.85),
    borderRadius: wp(2),
    backgroundColor: COLORS.inputBorder,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: wp(2),
    backgroundColor: COLORS.primary,
  },
  progressFillComplete: {
    backgroundColor: COLORS.badgeGreenText,
  },
  stepsList: {
    gap: vs(10),
  },
  stepCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderWidth: 1.2,
    borderColor: COLORS.inputBorder,
    borderRadius: 16,
    paddingHorizontal: wp(3.8),
    paddingVertical: hp(1.5),
    gap: wp(3.2),
  },
  stepCardCurrent: {
    borderColor: COLORS.primary,
    backgroundColor: '#F5F8FF',
  },
  stepCardCompleted: {
    borderColor: '#BBF7D0',
  },
  stepCardDisabled: {
    opacity: 0.55,
    backgroundColor: COLORS.lightGrey,
  },
  stepIconWrap: {
    width: wp(10.5),
    height: wp(10.5),
    borderRadius: wp(5.25),
    backgroundColor: COLORS.lightGrey,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepIconWrapCurrent: {
    backgroundColor: '#E0EAFF',
  },
  stepIconWrapCompleted: {
    backgroundColor: COLORS.badgeGreenBg,
  },
  stepContent: {
    flex: 1,
  },
  stepTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(2),
    marginBottom: hp(0.3),
  },
  stepNumberLabel: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
  },
  statusBadge: {
    paddingHorizontal: wp(2.2),
    paddingVertical: hp(0.2),
    borderRadius: 10,
    backgroundColor: COLORS.lightGrey,
  },
  statusBadgeCompleted: {
    backgroundColor: COLORS.badgeGreenBg,
  },
  statusBadgeCurrent: {
    backgroundColor: '#E0EAFF',
  },
  statusBadgeText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.textSecondary,
  },
  statusBadgeTextCompleted: {
    color: COLORS.badgeGreenText,
  },
  statusBadgeTextCurrent: {
    color: COLORS.primary,
  },
  stepTitle: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.minSmall,
    color: COLORS.darkText,
  },
  stepDescription: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
    marginTop: hp(0.15),
  },
  footerButtonWrap: {
    marginTop: vs(20),
  },
});
