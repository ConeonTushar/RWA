import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  NativeSyntheticEvent,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { COLORS, FONTS, FONTSIZE } from '../../../utils/font';
import { hp, wp, textScale, vs } from '../../../utils/helper';
import { IMAGES } from '../../../assets/Images';
import {
  MAIN_TAB_NAVIGATOR,
  OTP_SCREEN,
  PROFILE_SCREEN,
  SELECT_SOCIETY_SCREEN,
  SOCIETY_ADDRESS_SCREEN,
  SOCIETY_BASICS_SCREEN,
  SOCIETY_CONTACT_SCREEN,
  SOCIETY_DOCUMENTS_SCREEN,
  SOCIETY_STRUCTURE_SCREEN,
} from '../../../navigations/url';
import { SCREENPARAMS } from '../../../navigations/types';
import SubmitButton from '../../../components/elements/SubmitButton';
import { useAppDispatch, useAppSelector } from '../../../stores/hooks';
import {
  verifyOtp,
  resendOtp,
  clearAuthError,
  fetchOnboardingProgress,
} from '../Services/Auth.slices';
import {
  selectAuthLoading,
  selectAuthMobile,
} from '../Services/Auth.selector';
import { showToast } from '../../../services/helper';

type OtpRouteProp = RouteProp<SCREENPARAMS, typeof OTP_SCREEN>;
type OtpNavigationProp = NativeStackNavigationProp<
  SCREENPARAMS,
  typeof OTP_SCREEN
>;

const OTP_LENGTH = 4;

const STEP_TO_SCREEN_MAP: Record<string, string> = {
  profile: PROFILE_SCREEN,
  user_profile: PROFILE_SCREEN,
  select_society: SELECT_SOCIETY_SCREEN,
  society_select: SELECT_SOCIETY_SCREEN,
  selectsociety: SELECT_SOCIETY_SCREEN,
  basics: SOCIETY_BASICS_SCREEN,
  society: SOCIETY_BASICS_SCREEN,
  society_basics: SOCIETY_BASICS_SCREEN,
  societybasics: SOCIETY_BASICS_SCREEN,
  society_details: SOCIETY_BASICS_SCREEN,
  societydetails: SOCIETY_BASICS_SCREEN,
  address: SOCIETY_ADDRESS_SCREEN,
  society_address: SOCIETY_ADDRESS_SCREEN,
  societyaddress: SOCIETY_ADDRESS_SCREEN,
  details: SOCIETY_STRUCTURE_SCREEN,
  structure: SOCIETY_STRUCTURE_SCREEN,
  society_structure: SOCIETY_STRUCTURE_SCREEN,
  societystructure: SOCIETY_STRUCTURE_SCREEN,
  amenities: SOCIETY_STRUCTURE_SCREEN,
  gates: SOCIETY_STRUCTURE_SCREEN,
  info: SOCIETY_CONTACT_SCREEN,
  contact: SOCIETY_CONTACT_SCREEN,
  society_info: SOCIETY_CONTACT_SCREEN,
  societyinfo: SOCIETY_CONTACT_SCREEN,
  society_contact: SOCIETY_CONTACT_SCREEN,
  societycontact: SOCIETY_CONTACT_SCREEN,
  documents: SOCIETY_DOCUMENTS_SCREEN,
  society_documents: SOCIETY_DOCUMENTS_SCREEN,
  societydocuments: SOCIETY_DOCUMENTS_SCREEN,
};

const resolveOnboardingDestination = (
  progress: any,
): { screen: string; isCompleted: boolean; societyId?: number | string } => {
  const data = progress?.data?.data ?? progress?.data ?? progress;
  const societyId =
    data?.societyId ?? data?.society?.id ?? data?.society_id ?? undefined;

  const isCompleted = Boolean(
    data?.isCompleted ??
      data?.isOnboardingCompleted ??
      data?.onboardingCompleted ??
      data?.completed,
  );
  if (isCompleted) {
    return { screen: MAIN_TAB_NAVIGATOR, isCompleted: true, societyId };
  }

  const completionPercentage = Number(data?.completionPercentage ?? 0);
  const completedSteps = Array.isArray(data?.completedSteps)
    ? data.completedSteps
    : [];

  if (completionPercentage === 0 && completedSteps.length === 0 && !societyId) {
    return { screen: SELECT_SOCIETY_SCREEN, isCompleted: false, societyId };
  }

  const rawStep =
    data?.nextScreen ??
    data?.nextStep ??
    data?.currentStep ??
    data?.pendingStep ??
    data?.incompleteStep ??
    data?.step ??
    data?.stage;

  if (typeof rawStep === 'string') {
    const normalized = rawStep.trim().toLowerCase().replace(/[\s-]+/g, '_');
    if (
      normalized === 'completed' ||
      normalized === 'done' ||
      normalized === 'home'
    ) {
      return { screen: MAIN_TAB_NAVIGATOR, isCompleted: true, societyId };
    }
    if (STEP_TO_SCREEN_MAP[normalized]) {
      return {
        screen: STEP_TO_SCREEN_MAP[normalized],
        isCompleted: false,
        societyId,
      };
    }
  }

  if (typeof rawStep === 'number') {
    const orderedSteps = [
      PROFILE_SCREEN,
      SOCIETY_BASICS_SCREEN,
      SOCIETY_ADDRESS_SCREEN,
      SOCIETY_STRUCTURE_SCREEN,
      SOCIETY_CONTACT_SCREEN,
      SOCIETY_DOCUMENTS_SCREEN,
    ];
    if (rawStep >= 0 && rawStep < orderedSteps.length) {
      return {
        screen: orderedSteps[rawStep],
        isCompleted: false,
        societyId,
      };
    }
  }

  const stepChecks: Array<[boolean | undefined, string]> = [
    [
      data?.profileCompleted ?? data?.isProfileCompleted ?? data?.hasProfile,
      PROFILE_SCREEN,
    ],
    [
      data?.basicsCompleted ??
        data?.societyBasicsCompleted ??
        data?.societyCreated,
      SOCIETY_BASICS_SCREEN,
    ],
    [
      data?.addressCompleted ?? data?.societyAddressCompleted,
      SOCIETY_ADDRESS_SCREEN,
    ],
    [
      data?.detailsCompleted ??
        data?.structureCompleted ??
        data?.societyDetailsCompleted ??
        data?.societyStructureCompleted,
      SOCIETY_STRUCTURE_SCREEN,
    ],
    [
      data?.infoCompleted ??
        data?.contactCompleted ??
        data?.societyInfoCompleted ??
        data?.societyContactCompleted,
      SOCIETY_CONTACT_SCREEN,
    ],
    [
      data?.documentsCompleted ?? data?.societyDocumentsCompleted,
      SOCIETY_DOCUMENTS_SCREEN,
    ],
  ];

  const firstIncomplete = stepChecks.find(([done]) => done === false);
  if (firstIncomplete) {
    return { screen: firstIncomplete[1], isCompleted: false, societyId };
  }

  return { screen: SELECT_SOCIETY_SCREEN, isCompleted: false, societyId };
};

const OtpScreen = () => {
  const navigation = useNavigation<OtpNavigationProp>();
  const route = useRoute<OtpRouteProp>();
  const dispatch = useAppDispatch();
  const loading = useAppSelector(selectAuthLoading);
  const storedMobile = useAppSelector(selectAuthMobile);

  const [otp, setOtp] = useState<string[]>(['', '', '', '']);
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);
  const [error, setError] = useState<string>('');

  const inputRefs = useRef<Array<any>>([]);
  const isSubmittingRef = useRef(false);
  const autoSubmitTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );

  const mobileNumber = route.params?.mobile || storedMobile;
  const maskedMobile = mobileNumber
    ? `+91 XXXXX XX${mobileNumber.slice(-3)}`
    : '+91 XXXXX XX989';

  const submitOtp = useCallback(
    async (enteredOtp: string) => {
      if (isSubmittingRef.current) {
        return;
      }
      if (enteredOtp.length < OTP_LENGTH) {
        setError('Please enter all 4 digits');
        return;
      }
      if (!mobileNumber) {
        setError('Mobile number is missing. Please go back and try again.');
        return;
      }

      isSubmittingRef.current = true;
      setError('');
      try {
        const result = await dispatch(
          verifyOtp({ mobile: mobileNumber, otp: enteredOtp }),
        ).unwrap();
        const verifiedOtp = result?.data?.otp ?? result?.data?.data?.otp;
        showToast({
          type: 'success',
          title: result?.data?.message || 'OTP verified successfully',
          message:
            verifiedOtp !== undefined && verifiedOtp !== null
              ? `Your OTP is: ${verifiedOtp}`
              : undefined,
        });

        try {
          const progress = await dispatch(fetchOnboardingProgress()).unwrap();
          const { screen, isCompleted, societyId } =
            resolveOnboardingDestination(progress);
          if (isCompleted) {
            navigation.reset({
              index: 0,
              routes: [{ name: MAIN_TAB_NAVIGATOR }],
            });
          } else {
            navigation.navigate(
              screen as any,
              societyId ? { societyId } : undefined,
            );
          }
        } catch {
          navigation.navigate(SELECT_SOCIETY_SCREEN as any);
        }
      } catch (err: any) {
        const errorMessage =
          typeof err === 'string' ? err : 'Invalid OTP. Please try again.';
        setError(errorMessage);
        showToast({
          type: 'error',
          title: errorMessage,
        });
      } finally {
        isSubmittingRef.current = false;
      }
    },
    [dispatch, mobileNumber, navigation],
  );

  const fillAndAutoSubmitOtp = useCallback(
    (rawOtp: string | number | undefined | null) => {
      if (rawOtp === undefined || rawOtp === null) {
        return;
      }
      const digits = String(rawOtp)
        .replace(/[^0-9]/g, '')
        .slice(0, OTP_LENGTH)
        .split('');
      if (digits.length !== OTP_LENGTH) {
        return;
      }

      setOtp(digits);
      setError('');
      if (autoSubmitTimeoutRef.current) {
        clearTimeout(autoSubmitTimeoutRef.current);
      }
      autoSubmitTimeoutRef.current = setTimeout(() => {
        submitOtp(digits.join(''));
      }, 300);
    },
    [submitOtp],
  );

  useEffect(() => {
    if (route.params?.otp !== undefined && route.params?.otp !== null) {
      fillAndAutoSubmitOtp(route.params.otp);
    }
    return () => {
      if (autoSubmitTimeoutRef.current) {
        clearTimeout(autoSubmitTimeoutRef.current);
      }
    };
  }, [fillAndAutoSubmitOtp, route.params?.otp]);

  const handleOtpChange = (text: string, index: number) => {
    if (error) {
      setError('');
      dispatch(clearAuthError());
    }
    // Handle paste of multiple digits
    if (text.length > 1) {
      const digits = text
        .replace(/[^0-9]/g, '')
        .slice(0, OTP_LENGTH)
        .split('');
      const newOtp = [...otp];
      digits.forEach((digit, i) => {
        if (i < OTP_LENGTH) {
          newOtp[i] = digit;
        }
      });
      setOtp(newOtp);
      const nextFocus = Math.min(digits.length, OTP_LENGTH - 1);
      inputRefs.current[nextFocus]?.focus();
      if (digits.length === OTP_LENGTH) {
        submitOtp(digits.join(''));
      }
      return;
    }

    const digit = text.replace(/[^0-9]/g, '');
    const newOtp = [...otp];
    newOtp[index] = digit;
    setOtp(newOtp);

    // Auto-advance to next input if digit entered
    if (digit && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    } else if (digit && newOtp.every(d => d !== '')) {
      submitOtp(newOtp.join(''));
    }
  };

  const handleKeyPress = (
    e: NativeSyntheticEvent<{ key: string }>,
    index: number,
  ) => {
    if (e.nativeEvent.key === 'Backspace') {
      if (!otp[index] && index > 0) {
        const newOtp = [...otp];
        newOtp[index - 1] = '';
        setOtp(newOtp);
        inputRefs.current[index - 1]?.focus();
      }
    }
  };

  const handleVerify = () => {
    submitOtp(otp.join(''));
  };

  const handleResend = async () => {
    setOtp(['', '', '', '']);
    setError('');
    dispatch(clearAuthError());
    inputRefs.current[0]?.focus();

    if (!mobileNumber) {
      return;
    }

    try {
      const result = await dispatch(resendOtp(mobileNumber)).unwrap();
      const resentOtp = result?.data?.otp ?? result?.data?.data?.otp;
      showToast({
        type: 'success',
        title:
          result?.message || result?.data?.message || 'OTP resent successfully',
        message:
          resentOtp !== undefined && resentOtp !== null
            ? `Your OTP is: ${resentOtp}`
            : undefined,
      });
      fillAndAutoSubmitOtp(resentOtp);
    } catch (err: any) {
      const errorMessage =
        typeof err === 'string'
          ? err
          : 'Failed to resend OTP. Please try again.';
      showToast({
        type: 'error',
        title: errorMessage,
      });
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle="dark-content"
        {...(Platform.OS === 'android'
          ? { backgroundColor: COLORS.white }
          : {})}
      />

      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? vs(10) : 0}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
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

          {/* Top Illustration */}
          <View style={styles.illustrationContainer}>
            <Image
              source={IMAGES.otpIllustration}
              style={styles.illustration}
              resizeMode="contain"
            />
          </View>

          {/* Bottom Form Section */}
          <View style={styles.bottomSection}>
            <View style={styles.textContainer}>
              <Text style={styles.title}>Verify OTP</Text>
              <Text style={styles.subtitle}>
                We’ve sent a 4-digit code to {maskedMobile}
              </Text>
            </View>

            {/* OTP Input Boxes */}
            <View style={styles.otpRow}>
              {otp.map((digit, index) => {
                const isFocused = focusedIndex === index;
                const isFilled = digit.length > 0;
                return (
                  <View
                    key={index}
                    style={[
                      styles.otpBox,
                      isFocused && styles.otpBoxFocused,
                      isFilled && styles.otpBoxFilled,
                      error ? styles.otpBoxError : undefined,
                    ]}
                  >
                    <TextInput
                      ref={ref => {
                        inputRefs.current[index] = ref;
                      }}
                      style={styles.otpInput}
                      value={digit}
                      onChangeText={text => handleOtpChange(text, index)}
                      onKeyPress={e => handleKeyPress(e, index)}
                      onFocus={() => setFocusedIndex(index)}
                      onBlur={() => setFocusedIndex(null)}
                      keyboardType="number-pad"
                      maxLength={1}
                      textAlign="center"
                      selectTextOnFocus
                    />
                  </View>
                );
              })}
            </View>

            {error ? <Text style={styles.errorText}>{error}</Text> : null}

            {/* Resend Section */}
            <View style={styles.resendContainer}>
              <Text style={styles.resendQuestion}>
                Didn’t received the code?
              </Text>
              <TouchableOpacity
                onPress={handleResend}
                disabled={loading}
                activeOpacity={0.7}
                style={styles.resendButton}
              >
                <Text style={styles.resendText}>Resend OTP</Text>
              </TouchableOpacity>
            </View>

            {/* Verify Button */}
            <SubmitButton
              title="Verify & Continue"
              onPress={handleVerify}
              loading={loading}
              containerStyle={styles.verifyButtonContainer}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

export default OtpScreen;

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
    paddingBottom: vs(16),
  },
  headerBar: {
    paddingTop: vs(8),
    paddingBottom: vs(4),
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
  illustrationContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: vs(8),
  },
  illustration: {
    width: wp(82),
    height: hp(32),
    alignSelf: 'center',
  },
  bottomSection: {
    width: '100%',
    paddingBottom: vs(12),
  },
  textContainer: {
    marginBottom: vs(20),
  },
  title: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
    marginBottom: vs(4),
  },
  subtitle: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
    lineHeight: textScale(15),
  },
  otpRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    marginBottom: vs(16),
  },
  otpBox: {
    width: wp(18),
    height: wp(18),
    maxHeight: vs(64),
    maxWidth: vs(64),
    borderWidth: 1.2,
    borderColor: COLORS.inputBorder,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.white,
  },
  otpBoxFocused: {
    borderColor: COLORS.darkText,
  },
  otpBoxFilled: {
    borderColor: COLORS.inputBorder,
  },
  otpBoxError: {
    borderColor: COLORS.red,
  },
  otpInput: {
    width: '100%',
    height: '100%',
    textAlign: 'center',
    fontFamily: FONTS.BOLD_OUTFIT,
    fontSize: FONTSIZE.h5,
    color: COLORS.darkText,
    padding: 0,
  },
  errorText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.red,
    textAlign: 'center',
    marginBottom: vs(8),
  },
  resendContainer: {
    alignItems: 'center',
    marginTop: vs(12),
    marginBottom: vs(20),
  },
  resendQuestion: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
    marginBottom: vs(6),
  },
  resendButton: {
    paddingVertical: vs(2),
    paddingHorizontal: wp(2),
  },
  resendText: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.tiny,
    color: COLORS.darkText,
  },
  verifyButtonContainer: {
    paddingTop: vs(8),
    paddingBottom: vs(8),
  },
});
