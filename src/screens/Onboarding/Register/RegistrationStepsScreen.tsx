import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAndroidKeyboardHeight } from '../../../hooks';
import {
  RouteProp,
  useFocusEffect,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { COLORS, FONTS, FONTSIZE } from '../../../utils/font';
import { hp, textScale, vs, wp } from '../../../utils/helper';
import { RWA_USER_TOKEN_KEY } from '../../../utils/constants';
import { IMAGES } from '../../../assets/Images';
import {
  LOGIN_SCREEN,
  MAIN_TAB_NAVIGATOR,
  REGISTRATION_STEPS_SCREEN,
  VERIFICATION_PENDING_SCREEN,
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
  const insets = useSafeAreaInsets();
  const keyboardHeight = useAndroidKeyboardHeight();
  const route = useRoute<RegistrationStepsRouteProp>();
  const dispatch = useAppDispatch();

  const onboardingProgress = useAppSelector(selectOnboardingProgress);
  const loading = useAppSelector(selectAuthLoading);
  const storedSocietyId = useAppSelector(selectCreatedSocietyId);
  const [refreshing, setRefreshing] = useState(false);

  const redirectToLoginIfUnauthenticated = useCallback(
    async (err?: any) => {
      const token = await AsyncStorage.getItem(RWA_USER_TOKEN_KEY);
      const errMsg = typeof err === 'string' ? err : err?.message || '';
      const isAuthFailure =
        !token ||
        !token.trim() ||
        token === 'null' ||
        token === 'undefined' ||
        /token|unauthori|expired|session|forbidden|401|403/i.test(errMsg);

      if (isAuthFailure) {
        await AsyncStorage.removeItem(RWA_USER_TOKEN_KEY);
        navigation.reset({
          index: 0,
          routes: [{ name: LOGIN_SCREEN }],
        });
        return true;
      }
      return false;
    },
    [navigation],
  );

  useFocusEffect(
    useCallback(() => {
      let active = true;
      const syncProgress = async () => {
        const redirected = await redirectToLoginIfUnauthenticated();
        if (redirected || !active) {
          return;
        }
        try {
          await dispatch(fetchOnboardingProgress()).unwrap();
        } catch (err) {
          if (active) {
            await redirectToLoginIfUnauthenticated(err);
          }
        }
      };
      syncProgress();
      return () => {
        active = false;
      };
    }, [dispatch, redirectToLoginIfUnauthenticated]),
  );

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await dispatch(fetchOnboardingProgress()).unwrap();
    } catch (err) {
      await redirectToLoginIfUnauthenticated(err);
    } finally {
      setRefreshing(false);
    }
  }, [dispatch, redirectToLoginIfUnauthenticated]);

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

  const completionPercentage = destination.completionPercentage;
  const allStepsCompleted =
    completedCount === totalSteps || completionPercentage >= 100;
  const canEnterDashboard = destination.isCompleted && destination.isVerified;
  const isVerificationPending = allStepsCompleted && !destination.isVerified;

  const currentStepItem =
    steps.find(step => step.status === 'current') ??
    steps.find(step => step.status !== 'completed');

  const handlePrimaryAction = useCallback(() => {
    if (canEnterDashboard) {
      navigation.reset({
        index: 0,
        routes: [{ name: MAIN_TAB_NAVIGATOR }],
      });
      return;
    }

    if (isVerificationPending) {
      handleRefresh();
      return;
    }

    const nextStep = currentStepItem ?? steps[0];
    if (nextStep) {
      navigateToStep(nextStep.screen, nextStep.requiresSocietyId);
    }
  }, [
    canEnterDashboard,
    currentStepItem,
    handleRefresh,
    isVerificationPending,
    navigateToStep,
    navigation,
    steps,
  ]);

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle="dark-content"
        {...(Platform.OS === 'android'
          ? { backgroundColor: COLORS.white }
          : {})}
      />

      <KeyboardAvoidingView
        style={[
          styles.keyboardView,
          Platform.OS === 'android' && keyboardHeight > 0
            ? { paddingBottom: keyboardHeight }
            : null,
        ]}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? insets.top : 0}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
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
              onPress={() => navigation.navigate(LOGIN_SCREEN)}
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

          {isVerificationPending && (
            <View style={styles.verificationBanner}>
              <View style={styles.verificationIconWrap}>
                <VectorIcon
                  type="Feather"
                  name="clock"
                  size={wp(4.6)}
                  color={COLORS.badgeWarningText}
                />
              </View>
              <View style={styles.verificationTextWrap}>
                <Text style={styles.verificationTitle}>
                  Profile is under verification
                </Text>
                <Text style={styles.verificationSubtitle}>
                  Your registration is 100% completed. Our team is verifying
                  your profile — dashboard access will unlock once verified.
                </Text>
              </View>
            </View>
          )}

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
              <View style={styles.summaryTextWrap}>
                <Text style={styles.summaryTitle}>
                  {allStepsCompleted
                    ? 'All steps completed'
                    : `${completedCount} of ${totalSteps} steps completed`}
                </Text>
                <Text style={styles.summarySubtitle}>
                  {canEnterDashboard
                    ? 'Your society registration is ready.'
                    : isVerificationPending
                    ? 'Profile verification pending. Dashboard unlocks once verified.'
                    : `Next up: ${
                        currentStepItem?.title ?? destination.nextStepLabel
                      }`}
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

        {!isVerificationPending && (
          <View style={styles.footerButtonWrap}>
            <SubmitButton
              title={canEnterDashboard ? 'Go to Dashboard' : 'Continue Setup'}
              onPress={handlePrimaryAction}
            />
          </View>
        )}
      </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

export default RegistrationStepsScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  keyboardView: {
    flex: 1,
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
  verificationBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: COLORS.approvalAmberBg,
    borderWidth: 1,
    borderColor: COLORS.approvalAmberText,
    borderRadius: 14,
    paddingHorizontal: wp(3.8),
    paddingVertical: hp(1.4),
    marginBottom: vs(16),
    gap: wp(3),
  },
  verificationIconWrap: {
    width: wp(8.5),
    height: wp(8.5),
    borderRadius: wp(4.25),
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: hp(0.2),
  },
  verificationTextWrap: {
    flex: 1,
  },
  verificationTitle: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.minSmall,
    color: COLORS.badgeWarningText,
  },
  verificationSubtitle: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.darkText,
    marginTop: hp(0.25),
    lineHeight: textScale(14),
  },
  summaryHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: hp(1.2),
  },
  summaryTextWrap: {
    flex: 1,
    paddingRight: wp(3),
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
