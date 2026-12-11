import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Image,
  Platform,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { IMAGES } from '../../../assets/Images';
import { SCREENPARAMS } from '../../../navigations/types';
import { MAIN_TAB_NAVIGATOR } from '../../../navigations/url';
import { useAppDispatch, useAppSelector } from '../../../stores/hooks';
import { COLORS, FONTS, FONTSIZE } from '../../../utils/font';
import { hp, textScale, wp } from '../../../utils/helper';
import { selectOnboardingProgress } from '../Services/Auth.selector';
import { fetchOnboardingProgress } from '../Services/Auth.slices';
import { resolveOnboardingDestination } from '../Services/onboardingProgressHelper';

type VerificationPendingNavigationProp =
  NativeStackNavigationProp<SCREENPARAMS>;

const VerificationPendingScreen = () => {
  const navigation = useNavigation<VerificationPendingNavigationProp>();
  const dispatch = useAppDispatch();

  const onboardingProgress = useAppSelector(selectOnboardingProgress);
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      dispatch(fetchOnboardingProgress());
    }, [dispatch]),
  );

  const destination = useMemo(
    () => resolveOnboardingDestination(onboardingProgress),
    [onboardingProgress],
  );

  useEffect(() => {
    if (destination.isCompleted && destination.isVerified) {
      navigation.reset({
        index: 0,
        routes: [{ name: MAIN_TAB_NAVIGATOR }],
      });
    }
  }, [destination.isCompleted, destination.isVerified, navigation]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const progress = await dispatch(fetchOnboardingProgress()).unwrap();
      const next = resolveOnboardingDestination(progress);
      if (next.isCompleted && next.isVerified) {
        navigation.reset({
          index: 0,
          routes: [{ name: MAIN_TAB_NAVIGATOR }],
        });
      }
    } catch {
      // Ignore refresh errors; keep current status visible
    } finally {
      setRefreshing(false);
    }
  }, [dispatch, navigation]);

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
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={COLORS.greenPrimary}
          />
        }
      >
        <View style={styles.centerContent}>
          <Image
            source={IMAGES.verificationPending}
            style={styles.illustration}
            resizeMode="contain"
          />

          <Text style={styles.title}>Your Profile Is Under Verification!</Text>
          <Text style={styles.subtitle}>
            Your details and documents have been submitted successfully. Our
            society management team is reviewing your request.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
};

export default VerificationPendingScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
    marginTop: hp(15),
    paddingHorizontal: wp(8),
  },
  centerContent: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  illustration: {
    width: wp(68),
    height: hp(30),
    marginBottom: hp(3),
  },
  title: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.l1,
    color: COLORS.darkText,
    textAlign: 'center',
    marginBottom: hp(1.2),
  },
  subtitle: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.minTiny,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: textScale(18),
  },
});
