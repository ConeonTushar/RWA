import React, { useEffect, useState } from 'react';
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAndroidKeyboardHeight } from '../../../hooks';
import InputBox from '../../../components/elements/InputBox';
import CustomDropdown from '../../../components/elements/CustomDropdown';
import SubmitButton from '../../../components/elements/SubmitButton';
import { COLORS, FONTS, FONTSIZE } from '../../../utils/font';
import { wp, textScale, vs } from '../../../utils/helper';
import { IMAGES } from '../../../assets/Images';
import {
  REGISTRATION_STEPS_SCREEN,
  SOCIETY_ADDRESS_SCREEN,
  SOCIETY_DOCUMENTS_SCREEN,
} from '../../../navigations/url';
import { SCREENPARAMS } from '../../../navigations/types';
import { useAppDispatch, useAppSelector } from '../../../stores/hooks';
import {
  fetchSectors,
  fetchSocietyAddress,
  fetchSocietyAddressOptions,
  saveSocietyAddress,
  updateSocietyAddress,
  updateSocietySector,
} from './Services/SocietyRegister.slices';
import {
  selectCities,
  selectCreatedSocietyId,
  selectFetchingSectors,
  selectSaveAddressLoading,
  selectSectors,
  selectSocietyAddress,
  selectSocietyDetails,
  selectStates,
  selectZipcodes,
} from './Services/SocietyRegister.selector';
import { selectOnboardingProgress } from '../Services/Auth.selector';
import { showToast } from '../../../services/helper';
import OnboardingProgressBar from './Components/OnboardingProgressBar';

type SocietyAddressRouteProp = RouteProp<
  SCREENPARAMS,
  typeof SOCIETY_ADDRESS_SCREEN
>;
type SocietyAddressNavigationProp = NativeStackNavigationProp<SCREENPARAMS>;

const SocietyAddressScreen = () => {
  const navigation = useNavigation<SocietyAddressNavigationProp>();
  const route = useRoute<SocietyAddressRouteProp>();
  const insets = useSafeAreaInsets();
  const keyboardHeight = useAndroidKeyboardHeight();
  const dispatch = useAppDispatch();

  const submitting = useAppSelector(selectSaveAddressLoading);
  const storedSocietyId = useAppSelector(selectCreatedSocietyId);
  const onboardingProgress = useAppSelector(selectOnboardingProgress);
  const societyDetails = useAppSelector(selectSocietyDetails);
  const societyAddress = useAppSelector(selectSocietyAddress);
  const apiCities = useAppSelector(selectCities);
  const apiStates = useAppSelector(selectStates);
  const apiSectors = useAppSelector(selectSectors);
  const fetchingSectors = useAppSelector(selectFetchingSectors);
  const apiZipcodes = useAppSelector(selectZipcodes);
  const societyId =
    route.params?.societyId ??
    storedSocietyId ??
    onboardingProgress?.societyId ??
    onboardingProgress?.society?.id;

  useEffect(() => {
    dispatch(fetchSocietyAddressOptions());
  }, [dispatch]);

  useEffect(() => {
    if (societyId) {
      dispatch(fetchSocietyAddress(societyId));
    }
  }, [dispatch, societyId]);

  const citiesData = apiCities;
  const statesData = apiStates;

  const [addressLine1, setAddressLine1] = useState('');
  const [addressLine2, setAddressLine2] = useState('');
  const [landmark, setLandmark] = useState('');
  const [city, setCity] = useState<string | number | null>(null);
  const [sector, setSector] = useState<string | number | null>(null);
  const [state, setState] = useState<string | number | null>(null);
  const [pinCode, setPinCode] = useState<string | number>('');
  const [latitude, setLatitude] = useState<number | undefined>(undefined);
  const [longitude, setLongitude] = useState<number | undefined>(undefined);

  useEffect(() => {
    if (city !== null && city !== undefined && city !== '') {
      dispatch(fetchSectors({ cityId: city }));
    }
  }, [dispatch, city]);

  useEffect(() => {
    if (!societyAddress) {
      return;
    }
    if (societyAddress.addressLine1) {
      setAddressLine1(societyAddress.addressLine1);
    }
    if (societyAddress.addressLine2) {
      setAddressLine2(societyAddress.addressLine2);
    }
    if (societyAddress.landmark) {
      setLandmark(societyAddress.landmark);
    }
    if (societyAddress.cityId !== null && societyAddress.cityId !== undefined) {
      setCity(societyAddress.cityId);
    } else if (societyAddress.city && apiCities.length > 0) {
      const normalizedCity = societyAddress.city.trim().toLowerCase();
      const matchedCity = apiCities.find(
        item => item.name.trim().toLowerCase() === normalizedCity,
      );
      if (matchedCity) {
        setCity(matchedCity.id);
      }
    }
    if (
      societyAddress.sectorId !== null &&
      societyAddress.sectorId !== undefined
    ) {
      setSector(societyAddress.sectorId);
    } else if (societyAddress.sector && apiSectors.length > 0) {
      const normalizedSector = societyAddress.sector.trim().toLowerCase();
      const matchedSector = apiSectors.find(
        item => item.name.trim().toLowerCase() === normalizedSector,
      );
      if (matchedSector) {
        setSector(matchedSector.id);
      }
    }
    if (
      societyAddress.stateId !== null &&
      societyAddress.stateId !== undefined
    ) {
      setState(societyAddress.stateId);
    } else if (societyAddress.state && apiStates.length > 0) {
      const normalizedState = societyAddress.state.trim().toLowerCase();
      const matchedState = apiStates.find(
        item => item.name.trim().toLowerCase() === normalizedState,
      );
      if (matchedState) {
        setState(matchedState.id);
      }
    }
    if (societyAddress.pincode) {
      const matchedZip = apiZipcodes.find(
        item =>
          String(item.id) === String(societyAddress.pincode) ||
          item.name.startsWith(String(societyAddress.pincode)),
      );
      setPinCode(matchedZip ? matchedZip.id : societyAddress.pincode);
    }
    if (
      societyAddress.latitude !== null &&
      societyAddress.latitude !== undefined
    ) {
      const parsedLat = Number(societyAddress.latitude);
      if (!Number.isNaN(parsedLat)) {
        setLatitude(parsedLat);
      }
    }
    if (
      societyAddress.longitude !== null &&
      societyAddress.longitude !== undefined
    ) {
      const parsedLng = Number(societyAddress.longitude);
      if (!Number.isNaN(parsedLng)) {
        setLongitude(parsedLng);
      }
    }
  }, [societyAddress, apiCities, apiStates, apiSectors, apiZipcodes]);

  const [errors, setErrors] = useState<Record<string, string>>({});

  const clearError = (key: string) => {
    if (errors[key]) {
      setErrors(prev => {
        const updated = { ...prev };
        delete updated[key];
        return updated;
      });
    }
  };

  const getResolvedPinCode = () => {
    const matchedZipcode = apiZipcodes.find(item => item.id === pinCode)?.name;
    if (matchedZipcode) {
      return matchedZipcode.split(' - ')[0].trim();
    }
    return String(pinCode ?? '').trim();
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    const resolvedPinCode = getResolvedPinCode();
    if (!addressLine1.trim()) {
      newErrors.addressLine1 = 'Please enter address line 1';
    }
    if (!city) {
      newErrors.city = 'Please select city';
    }
    if (!state) {
      newErrors.state = 'Please select state';
    }
    if (!resolvedPinCode) {
      newErrors.pinCode = 'Please enter PIN code';
    } else if (!/^\d{6}$/.test(resolvedPinCode)) {
      newErrors.pinCode = 'Please enter a valid 6-digit PIN code';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleContinue = async () => {
    if (!validate()) {
      return;
    }

    if (!societyId) {
      showToast({
        type: 'error',
        title: 'Society ID is missing. Please complete society basics first.',
      });
      return;
    }

    const resolvedPinCode = getResolvedPinCode();
    const isFromProfile = Boolean(route.params?.fromProfile);
    const isEditMode =
      isFromProfile ||
      Boolean(societyAddress?.id || societyAddress?.addressLine1);
    const addressPayload = {
      societyId,
      addressLine1: addressLine1.trim(),
      addressLine2: addressLine2.trim() || undefined,
      landmark: landmark.trim() || undefined,
      cityId: Number(city),
      stateId: Number(state),
      ...(sector ? { sectorId: Number(sector) } : {}),
      pincode: resolvedPinCode,
      latitude: latitude ?? 28.4455,
      longitude: longitude ?? 77.0419,
    };

    try {
      if (sector) {
        const societyName =
          societyDetails?.societyName ??
          onboardingProgress?.society?.societyName;
        await dispatch(
          updateSocietySector({
            societyId,
            sectorId: Number(sector),
            ...(societyName ? { societyName } : {}),
          }),
        ).unwrap();
      }

      const result = await dispatch(
        isEditMode
          ? updateSocietyAddress(addressPayload)
          : saveSocietyAddress(addressPayload),
      ).unwrap();

      showToast({
        type: 'success',
        title:
          result?.message ||
          (isEditMode
            ? 'Society address updated successfully'
            : 'Society address saved successfully'),
      });
      if (isFromProfile) {
        dispatch(fetchSocietyAddress(societyId));
        navigation.goBack();
        return;
      }
      navigation.navigate(
        SOCIETY_DOCUMENTS_SCREEN,
        societyId ? { societyId } : undefined,
      );
    } catch (err: any) {
      const errorMessage =
        typeof err === 'string'
          ? err
          : isEditMode
          ? 'Failed to update society address. Please try again.'
          : 'Failed to save society address. Please try again.';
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
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          {/* Top Section */}
          <View style={styles.topSection}>
            {/* Header Bar */}
            <View style={styles.headerBar}>
              <TouchableOpacity
                style={styles.backButton}
                onPress={() =>
                  route.params?.fromProfile
                    ? navigation.goBack()
                    : navigation.navigate(REGISTRATION_STEPS_SCREEN)
                }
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

            {!route.params?.fromProfile && <OnboardingProgressBar />}

            {/* Title & Subtitle */}
            <View style={styles.textContainer}>
              <Text style={styles.title}>Society basics</Text>
              <Text style={styles.subtitle}>
                Let's start with the basic information about your society.
              </Text>
            </View>

            {/* Form Fields */}
            <View style={styles.formContainer}>
              <InputBox
                label="Address line 1"
                required
                value={addressLine1}
                onChangeText={text => {
                  setAddressLine1(text);
                  clearError('addressLine1');
                }}
                placeholder="Street, area"
                placeholderTextColor={COLORS.placeholder}
                error={errors.addressLine1}
                containerStyle={styles.inputSpacing}
              />

              <InputBox
                label="Address line 2 (optional)"
                value={addressLine2}
                onChangeText={setAddressLine2}
                placeholder="Building, sector, locality"
                placeholderTextColor={COLORS.placeholder}
                containerStyle={styles.inputSpacing}
              />

              <InputBox
                label="Landmark (optional)"
                value={landmark}
                onChangeText={setLandmark}
                placeholder="Nearby landmark"
                placeholderTextColor={COLORS.placeholder}
                containerStyle={styles.inputSpacing}
              />

              <CustomDropdown
                label="City"
                required
                data={citiesData}
                value={city}
                onChange={val => {
                  if (val !== city) {
                    setSector(null);
                  }
                  setCity(val);
                  clearError('city');
                }}
                placeholder="Search city"
                error={errors.city}
                containerStyle={styles.inputSpacing}
              />

              <CustomDropdown
                label="Sector"
                data={apiSectors}
                value={sector}
                onChange={val => {
                  setSector(val);
                  clearError('sector');
                }}
                placeholder={
                  !city
                    ? 'Select city first'
                    : fetchingSectors
                    ? 'Loading sectors...'
                    : apiSectors.length === 0
                    ? 'No sectors available'
                    : 'Select sector'
                }
                error={errors.sector}
                containerStyle={styles.inputSpacing}
              />

              <CustomDropdown
                label="State"
                required
                data={statesData}
                value={state}
                onChange={val => {
                  setState(val);
                  clearError('state');
                }}
                placeholder="Select state"
                error={errors.state}
                containerStyle={styles.inputSpacing}
              />

              {apiZipcodes.length > 0 ? (
                <CustomDropdown
                  label="Pin code"
                  required
                  data={apiZipcodes}
                  value={pinCode || null}
                  onChange={val => {
                    setPinCode(val);
                    clearError('pinCode');
                  }}
                  placeholder="Select pin code"
                  error={errors.pinCode}
                  containerStyle={styles.inputSpacing}
                />
              ) : (
                <InputBox
                  label="Pin code"
                  required
                  value={String(pinCode)}
                  onChangeText={text => {
                    setPinCode(text);
                    clearError('pinCode');
                  }}
                  placeholder="411001"
                  placeholderTextColor={COLORS.placeholder}
                  keyboardType="numeric"
                  maxLength={6}
                  error={errors.pinCode}
                  containerStyle={styles.inputSpacing}
                />
              )}

              {/* Pin Your Society Location Card */}
              <View style={styles.locationSection}>
                <Text style={styles.sectionHeader}>
                  Pin Your Society Location
                </Text>
                <TouchableOpacity
                  style={styles.mapLocationBox}
                  activeOpacity={0.8}
                  onPress={() =>
                    Alert.alert('Map Location', 'Map picker will be launched.')
                  }
                >
                  <Text style={styles.mapLocationText}>
                    Select Location On Map
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </ScrollView>

        {/* Bottom Button */}
        <View style={[styles.footerContainer]}>
          <SubmitButton
            title={route.params?.fromProfile ? 'Save' : 'Continue'}
            loading={submitting}
            onPress={handleContinue}
          />
        </View>
      </KeyboardAvoidingView>
    </View>
  );
};

export default SocietyAddressScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  keyboardView: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: wp(6),
    paddingBottom: vs(16),
  },
  footerContainer: {
    paddingHorizontal: wp(6),
    paddingTop: vs(8),
    paddingBottom: vs(16),
    backgroundColor: COLORS.white,
  },
  topSection: {
    width: '100%',
  },
  headerBar: {
    paddingTop: vs(8),
    paddingBottom: vs(12),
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
    marginTop: vs(8),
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
    lineHeight: textScale(15),
  },
  formContainer: {
    width: '100%',
    marginTop: vs(8),
  },
  inputSpacing: {
    marginBottom: vs(16),
  },
  locationSection: {
    marginTop: vs(4),
    marginBottom: vs(16),
  },
  sectionHeader: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.tiny,
    color: COLORS.darkText,
    marginBottom: vs(8),
  },
  mapLocationBox: {
    width: '100%',
    height: vs(88),
    backgroundColor: '#D9D9D9',
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  mapLocationText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.darkText,
  },
});
