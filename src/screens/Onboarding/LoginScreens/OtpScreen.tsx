import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Image,
  Keyboard,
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
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { COLORS, FONTS, FONTSIZE } from '../../../utils/font';
import { hp, wp, textScale, vs } from '../../../utils/helper';
import { IMAGES } from '../../../assets/Images';
import {
  MAIN_TAB_NAVIGATOR,
  OTP_SCREEN,
  REGISTRATION_STEPS_SCREEN,
  VERIFICATION_PENDING_SCREEN,
} from '../../../navigations/url';
import { resolveOnboardingDestination } from '../Services/onboardingProgressHelper';
import { SCREENPARAMS } from '../../../navigations/types';
import SubmitButton from '../../../components/elements/SubmitButton';
import { useAppDispatch, useAppSelector } from '../../../stores/hooks';
import {
  verifyOtp,
  resendOtp,
  clearAuthError,
  fetchOnboardingProgress,
} from '../Services/Auth.slices';
import { selectAuthLoading, selectAuthMobile } from '../Services/Auth.selector';
import { showToast } from '../../../services/helper';
import { getFcmToken } from '../../../services/fcmService';

type OtpRouteProp = RouteProp<SCREENPARAMS, typeof OTP_SCREEN>;
type OtpNavigationProp = NativeStackNavigationProp<
  SCREENPARAMS,
  typeof OTP_SCREEN
>;

const OTP_LENGTH = 4;
const RESEND_OTP_SECONDS = 30;

const OtpScreen = () => {
  const navigation = useNavigation<OtpNavigationProp>();
  const route = useRoute<OtpRouteProp>();
  const dispatch = useAppDispatch();
  const loading = useAppSelector(selectAuthLoading);
  const storedMobile = useAppSelector(selectAuthMobile);

  const insets = useSafeAreaInsets();
  const [otp, setOtp] = useState<string[]>(['', '', '', '']);
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);
  const [error, setError] = useState<string>('');
  const [secondsLeft, setSecondsLeft] = useState<number>(RESEND_OTP_SECONDS);

  useEffect(() => {
    if (secondsLeft <= 0) {
      return;
    }
    const timer = setInterval(() => {
      setSecondsLeft(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [secondsLeft]);

  const inputRefs = useRef<Array<any>>([]);
  const scrollViewRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const isSubmittingRef = useRef(false);

  useEffect(() => {
    const showEvent =
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const subscription = Keyboard.addListener(showEvent, () => {
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 60);
    });

    return () => {
      subscription.remove();
    };
  }, []);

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
        const fcmToken = await getFcmToken();
        const result = await dispatch(
          verifyOtp({
            mobile: mobileNumber,
            otp: enteredOtp,
            fcmToken,
            platform: Platform.OS,
          }),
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
          const { isCompleted, isVerified, societyId } =
            resolveOnboardingDestination(progress);
          if (isCompleted && isVerified) {
            navigation.reset({
              index: 0,
              routes: [{ name: MAIN_TAB_NAVIGATOR }],
            });
          } else {
            navigation.reset({
              index: 0,
              routes: [
                {
                  name: REGISTRATION_STEPS_SCREEN,
                  params: societyId ? { societyId } : undefined,
                },
              ],
            });
          }
        } catch {
          navigation.reset({
            index: 0,
            routes: [{ name: REGISTRATION_STEPS_SCREEN }],
          });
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

  useEffect(() => {
    if (route.params?.otp !== undefined && route.params?.otp !== null) {
      showToast({
        type: 'info',
        title: 'OTP Sent',
        message: `Your OTP is: ${route.params.otp}`,
      });
    }
  }, [route.params?.otp]);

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
    if (secondsLeft > 0 || loading) {
      return;
    }
    setOtp(['', '', '', '']);
    setError('');
    dispatch(clearAuthError());
    inputRefs.current[0]?.focus();

    if (!mobileNumber) {
      return;
    }

    try {
      const result = await dispatch(resendOtp(mobileNumber)).unwrap();
      setSecondsLeft(RESEND_OTP_SECONDS);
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
        behavior="padding"
        keyboardVerticalOffset={
          Platform.OS === 'ios' ? Math.max(insets.top, vs(10)) : insets.top
        }
      >
        <ScrollView
          ref={scrollViewRef}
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
                      onFocus={() => {
                        setFocusedIndex(index);
                        scrollViewRef.current?.scrollToEnd({ animated: true });
                      }}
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
              {secondsLeft > 0 ? (
                <Text style={styles.resendTimerText}>
                  Resend OTP in 00:{String(secondsLeft).padStart(2, '0')}
                </Text>
              ) : (
                <TouchableOpacity
                  onPress={handleResend}
                  disabled={loading}
                  activeOpacity={0.7}
                  style={styles.resendButton}
                >
                  <Text style={styles.resendText}>Resend OTP</Text>
                </TouchableOpacity>
              )}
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
  resendTimerText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.tiny,
    color: COLORS.textSecondary,
    paddingVertical: vs(2),
  },
  verifyButtonContainer: {
    paddingTop: vs(8),
    paddingBottom: vs(8),
  },
});
