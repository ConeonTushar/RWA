import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import moment from 'moment';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import ImagePickerModal, { PickedImage } from '../../utils/ImagePickerModal';
import CustomDropdown, {
  DropdownItem,
} from '../../components/elements/CustomDropdown';
import InputBox from '../../components/elements/InputBox';
import SubmitButton from '../../components/elements/SubmitButton';
import { NoticeHeader } from '../../components/notices';
import {
  GuardAddedModal,
  GuardItemData,
  GuardShift,
} from '../../components/guards';
import { ADD_GUARD_SCREEN } from '../../navigations/url';
import { SCREENPARAMS } from '../../navigations/types';
import { useAppDispatch, useAppSelector } from '../../stores/hooks';
import { selectOnboardingProgress } from '../Onboarding/Services/Auth.selector';
import { fetchOnboardingProgress } from '../Onboarding/Services/Auth.slices';
import { resolveOnboardingDestination } from '../Onboarding/Services/onboardingProgressHelper';
import {
  selectCreatedSociety,
  selectSocietyDetails,
} from '../Onboarding/Register/Services/SocietyRegister.selector';
import { fetchSocietyDetails } from '../Onboarding/Register/Services/SocietyRegister.slices';
import { selectDashboardHeader } from '../HomeScreen/Services/HomeScreenselectors';
import {
  selectCreatingGuard,
  selectSocietyGates,
  selectSocietyGatesLoading,
  selectUpdatingGuard,
} from './Services/GuardsSelectors';
import {
  clearCreatedGuard,
  createGuard,
  fetchSocietyGates,
  updateGuard,
} from './Services/GuardsSlices';

const WORKING_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const SHIFTS: GuardShift[] = ['Morning', 'Evening', 'Night'];
const STATUS_OPTIONS = ['active', 'inactive'] as const;

const capitalize = (value?: string | null): string => {
  if (!value) return '';
  return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
};

const normalizeShift = (shift?: string | null): GuardShift => {
  const lower = shift?.toLowerCase();
  if (lower === 'evening') return 'Evening';
  if (lower === 'night') return 'Night';
  return 'Morning';
};

const getFileNameFromUrl = (url?: string | null): string => {
  if (!url) return 'Identity proof';
  const lastSegment = url.split('/').pop()?.split('?')[0];
  return lastSegment || 'Identity proof';
};

const AddGuardScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<SCREENPARAMS>>();
  const route = useRoute<RouteProp<SCREENPARAMS, typeof ADD_GUARD_SCREEN>>();
  const dispatch = useAppDispatch();

  const onboardingProgress = useAppSelector(selectOnboardingProgress);
  const createdSociety = useAppSelector(selectCreatedSociety);
  const societyDetails = useAppSelector(selectSocietyDetails);
  const dashboardHeader = useAppSelector(selectDashboardHeader);

  const gates = useAppSelector(selectSocietyGates);
  const gatesLoading = useAppSelector(selectSocietyGatesLoading);
  const creatingGuard = useAppSelector(selectCreatingGuard);
  const updatingGuard = useAppSelector(selectUpdatingGuard);

  const editGuard = route.params?.guardDetail;
  const isEditMode = Boolean(editGuard);
  const isSubmitting = isEditMode ? updatingGuard : creatingGuard;

  const editSocietyId = editGuard?.societyId ?? editGuard?.assignment?.societyId;
  const editSocietyName =
    editGuard?.societyName ?? editGuard?.assignment?.societyName;
  const editGateId = editGuard?.gateId ?? editGuard?.assignment?.gateId;
  const editGateName = editGuard?.gateName ?? editGuard?.assignment?.gateName;
  const editRole = editGuard?.role ?? editGuard?.assignment?.role;
  const editShift = editGuard?.shift ?? editGuard?.assignment?.shift;
  const editWorkingDays =
    editGuard?.workingDays ?? editGuard?.assignment?.workingDays;

  const societyId = useMemo(() => {
    if (editSocietyId) {
      return editSocietyId;
    }
    if (onboardingProgress) {
      const resolved = resolveOnboardingDestination(onboardingProgress);
      if (resolved.societyId) {
        return resolved.societyId;
      }
    }
    return (
      createdSociety?.id ??
      createdSociety?.societyId ??
      createdSociety?.society?.id ??
      createdSociety?.data?.id ??
      societyDetails?.id ??
      null
    );
  }, [editSocietyId, onboardingProgress, createdSociety, societyDetails]);

  const societyName = useMemo(() => {
    if (editSocietyName) {
      return editSocietyName;
    }
    const progressData =
      onboardingProgress?.data?.data ??
      onboardingProgress?.data ??
      onboardingProgress;
    return (
      dashboardHeader?.subtitle ||
      societyDetails?.societyName ||
      createdSociety?.societyName ||
      createdSociety?.society?.societyName ||
      progressData?.societyName ||
      progressData?.society?.societyName ||
      ''
    );
  }, [editSocietyName, dashboardHeader, societyDetails, createdSociety, onboardingProgress]);

  const [mobile, setMobile] = useState(editGuard?.mobile ?? '');
  const [fullName, setFullName] = useState(editGuard?.fullName ?? '');
  const [email, setEmail] = useState(editGuard?.email ?? '');
  const [initialPin, setInitialPin] = useState('');
  const [selectedGateId, setSelectedGateId] = useState<number | null>(
    editGateId ?? null,
  );
  const [workingDays, setWorkingDays] = useState<string[]>(
    Array.isArray(editWorkingDays) && editWorkingDays.length > 0
      ? editWorkingDays.map(day => capitalize(day))
      : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
  );
  const [selectedShift, setSelectedShift] = useState<GuardShift>(
    normalizeShift(editShift),
  );
  const [status, setStatus] = useState<string>(
    (
      editGuard?.status ??
      editGuard?.assignment?.status ??
      'active'
    ).toLowerCase(),
  );
  const [profileImage, setProfileImage] = useState<PickedImage | null>(null);
  const [identityProof, setIdentityProof] = useState<PickedImage | null>(null);
  const [pickerTarget, setPickerTarget] = useState<
    'profile' | 'identity' | null
  >(null);
  const activePickerTargetRef = useRef<'profile' | 'identity' | null>(null);
  const [createdGuard, setCreatedGuard] = useState<{
    guardId: string;
    pin: string;
  } | null>(null);

  useEffect(() => {
    if (!onboardingProgress) {
      dispatch(fetchOnboardingProgress());
    }
    return () => {
      dispatch(clearCreatedGuard());
    };
  }, [dispatch, onboardingProgress]);

  useEffect(() => {
    if (societyId) {
      dispatch(fetchSocietyGates(societyId));
      if (!societyName) {
        dispatch(fetchSocietyDetails(societyId));
      }
    }
  }, [dispatch, societyId, societyName]);

  const gateOptions: DropdownItem[] = useMemo(() => {
    return gates
      .filter(
        gate =>
          gate.status === undefined ||
          gate.status === null ||
          gate.status === 1 ||
          gate.status === 'active',
      )
      .map(gate => ({
        id: gate.id,
        name: gate.gateName,
      }));
  }, [gates]);

  const selectedGate = useMemo(
    () => gates.find(gate => gate.id === selectedGateId) ?? null,
    [gates, selectedGateId],
  );

  const handleToggleDay = (day: string) => {
    setWorkingDays(prev =>
      prev.includes(day) ? prev.filter(item => item !== day) : [...prev, day],
    );
  };

  const handleSelectAllDays = () => {
    setWorkingDays(prev =>
      prev.length === WORKING_DAYS.length ? [] : [...WORKING_DAYS],
    );
  };

  const openPicker = (target: 'profile' | 'identity') => {
    activePickerTargetRef.current = target;
    setPickerTarget(target);
  };

  const handleImagePicked = (image: PickedImage) => {
    const target = activePickerTargetRef.current;
    if (target === 'profile') {
      setProfileImage(image);
    } else if (target === 'identity') {
      setIdentityProof(image);
    }
  };

  const handleRemoveImage = () => {
    const target = activePickerTargetRef.current;
    if (target === 'profile') {
      setProfileImage(null);
    } else if (target === 'identity') {
      setIdentityProof(null);
    }
  };

  const handleSaveGuard = async () => {
    if (mobile.trim().length < 10) {
      Alert.alert(
        'Invalid mobile',
        'Please enter a valid 10-digit mobile number.',
      );
      return;
    }
    if (!fullName.trim()) {
      Alert.alert('Missing name', "Please enter the guard's full name.");
      return;
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      Alert.alert('Invalid email', 'Please enter a valid email address.');
      return;
    }
    if (!isEditMode && initialPin.trim() && !/^\d{4}$/.test(initialPin.trim())) {
      Alert.alert('Invalid PIN', 'Initial PIN must be a 4-digit number.');
      return;
    }
    const resolvedGateId = selectedGate?.id ?? editGateId;
    const resolvedGateName = selectedGate?.gateName ?? editGateName;
    if (!resolvedGateId || !resolvedGateName) {
      Alert.alert('Select gate', 'Please select a gate assignment.');
      return;
    }
    if (workingDays.length === 0) {
      Alert.alert('Working days', 'Please select at least one working day.');
      return;
    }
    if (!societyId) {
      Alert.alert(
        'Society unavailable',
        'Unable to determine society details. Please try again.',
      );
      return;
    }

    if (isEditMode && editGuard) {
      try {
        await dispatch(
          updateGuard({
            id: editGuard.id,
            fullName: fullName.trim(),
            mobile: mobile.trim(),
            email: email.trim() || undefined,
            societyId,
            societyName,
            gateId: resolvedGateId,
            gateName: resolvedGateName,
            role: editRole ?? 'guard',
            shift: selectedShift.toLowerCase(),
            workingDays: workingDays.map(day => day.toLowerCase()),
            status,
            profileImage,
            identityProof,
          }),
        ).unwrap();

        Alert.alert('Success', 'Guard updated successfully.', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      } catch (error: any) {
        Alert.alert(
          'Failed to update guard',
          typeof error === 'string'
            ? error
            : error?.message || 'Something went wrong. Please try again.',
        );
      }
      return;
    }

    const pinToUse =
      initialPin.trim() || Math.floor(1000 + Math.random() * 9000).toString();

    try {
      const created = await dispatch(
        createGuard({
          fullName: fullName.trim(),
          mobile: mobile.trim(),
          email: email.trim() || undefined,
          initialPin: pinToUse,
          societyId,
          societyName,
          gateId: resolvedGateId,
          gateName: resolvedGateName,
          role: 'guard',
          shift: selectedShift.toLowerCase(),
          workingDays: workingDays.map(day => day.toLowerCase()),
          profileImage,
          identityProof,
        }),
      ).unwrap();

      const newGuard: GuardItemData = {
        id: String(created.guardUserId),
        guardCode: created.guardId,
        name: created.fullName,
        gate: created.gateName,
        shift: selectedShift,
        isOnDuty: true,
        mobile: created.mobile,
        submittedDate: moment().format('DD MMM YYYY'),
        workingDays,
        pin: created.initialPin,
        documentName:
          identityProof?.name ||
          (created.identityProof ? 'Identity proof' : undefined),
      };

      route.params?.onAddGuard?.(newGuard);
      setCreatedGuard({
        guardId: created.guardId,
        pin: created.initialPin,
      });
    } catch (error: any) {
      Alert.alert(
        'Failed to add guard',
        typeof error === 'string'
          ? error
          : error?.message || 'Something went wrong. Please try again.',
      );
    }
  };

  const handleModalDone = () => {
    setCreatedGuard(null);
    dispatch(clearCreatedGuard());
    navigation.goBack();
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={0}
    >
      <View style={styles.headerWrapper}>
        <NoticeHeader
          title={isEditMode ? 'Edit guard' : 'Add guard'}
          onBackPress={() => navigation.goBack()}
        />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <TouchableOpacity
          activeOpacity={0.75}
          onPress={() => openPicker('profile')}
          style={styles.photoSection}
        >
          {profileImage?.uri || editGuard?.profileImage ? (
            <Image
              source={{
                uri: profileImage?.uri || editGuard?.profileImage || '',
              }}
              style={styles.photoCircle}
            />
          ) : (
            <View style={styles.photoCircle} />
          )}
          <Text style={styles.addPhotoTitle}>
            {profileImage || editGuard?.profileImage
              ? 'Change photo'
              : 'Add photo'}
          </Text>
          <Text style={styles.addPhotoSubtitle}>
            Take a clear photo of the helper
          </Text>
        </TouchableOpacity>

        <InputBox
          label="Mobile Number"
          required
          value={mobile}
          onChangeText={setMobile}
          placeholder="Enter mobile number"
          keyboardType="phone-pad"
          maxLength={10}
          leftIcon={<Text style={styles.countryPrefix}>+91 |</Text>}
          containerStyle={styles.fieldSpacing}
        />

        <InputBox
          label="Full Name"
          required
          value={fullName}
          onChangeText={setFullName}
          placeholder="Enter helper's full name"
          containerStyle={styles.fieldSpacing}
        />

        <InputBox
          label="Email"
          value={email}
          onChangeText={setEmail}
          placeholder="Enter email address"
          keyboardType="email-address"
          autoCapitalize="none"
          containerStyle={styles.fieldSpacing}
        />

        {!isEditMode ? (
          <InputBox
            label="Initial PIN"
            value={initialPin}
            onChangeText={setInitialPin}
            placeholder="Enter 4-digit PIN (optional)"
            keyboardType="number-pad"
            maxLength={4}
            containerStyle={styles.fieldSpacing}
          />
        ) : null}

        <CustomDropdown
          label="Gate"
          required
          data={gateOptions}
          value={selectedGateId}
          onChange={val => setSelectedGateId(Number(val))}
          placeholder={
            gatesLoading
              ? 'Loading gates...'
              : editGateName || 'Select gate'
          }
          containerStyle={styles.dropdownSpacing}
        />

        <View style={styles.sectionBlock}>
          <View style={styles.sectionTitleRow}>
            <Text style={styles.sectionLabel}>Working Days *</Text>
            <TouchableOpacity activeOpacity={0.7} onPress={handleSelectAllDays}>
              <Text style={styles.selectAllText}>select all</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.chipsWrap}>
            {WORKING_DAYS.map(day => {
              const selected = workingDays.includes(day);
              return (
                <TouchableOpacity
                  key={day}
                  activeOpacity={0.75}
                  onPress={() => handleToggleDay(day)}
                  style={[
                    styles.dayChip,
                    selected ? styles.chipActive : styles.chipInactive,
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      selected
                        ? styles.chipTextActive
                        : styles.chipTextInactive,
                    ]}
                  >
                    {day}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={styles.sectionBlock}>
          <Text style={styles.sectionLabel}>Shift *</Text>
          <View style={styles.chipsWrap}>
            {SHIFTS.map(shift => {
              const selected = selectedShift === shift;
              return (
                <TouchableOpacity
                  key={shift}
                  activeOpacity={0.75}
                  onPress={() => setSelectedShift(shift)}
                  style={[
                    styles.shiftChip,
                    selected ? styles.chipActive : styles.chipInactive,
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      selected
                        ? styles.chipTextActive
                        : styles.chipTextInactive,
                    ]}
                  >
                    {shift}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {isEditMode ? (
          <View style={styles.sectionBlock}>
            <Text style={styles.sectionLabel}>Status</Text>
            <View style={styles.chipsWrap}>
              {STATUS_OPTIONS.map(option => {
                const selected = status === option;
                return (
                  <TouchableOpacity
                    key={option}
                    activeOpacity={0.75}
                    onPress={() => setStatus(option)}
                    style={[
                      styles.shiftChip,
                      selected ? styles.chipActive : styles.chipInactive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        selected
                          ? styles.chipTextActive
                          : styles.chipTextInactive,
                      ]}
                    >
                      {capitalize(option)}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        ) : null}

        <TouchableOpacity
          activeOpacity={0.75}
          onPress={() => openPicker('identity')}
          style={[
            styles.idProofCard,
            (identityProof || editGuard?.identityProof) &&
              styles.idProofCardUploaded,
          ]}
        >
          <Text style={styles.idProofTitle}>
            {identityProof
              ? `${identityProof.name || 'Identity proof'} attached`
              : editGuard?.identityProof
              ? `${getFileNameFromUrl(editGuard.identityProof)} attached`
              : 'Identity Proof'}
          </Text>
          <Text style={styles.idProofSubtitle}>
            Upload a valid government-issued identity document.
          </Text>
        </TouchableOpacity>
      </ScrollView>

      <View style={styles.bottomFooter}>
        <SubmitButton
          title={isEditMode ? 'Update Guard' : 'Save Guard'}
          onPress={handleSaveGuard}
          loading={isSubmitting}
          disabled={isSubmitting}
          containerStyle={styles.saveBtnContainer}
        />
      </View>

      <ImagePickerModal
        visible={pickerTarget !== null}
        onClose={() => setPickerTarget(null)}
        onImagePicked={handleImagePicked}
        onRemoveImage={handleRemoveImage}
        hasImage={
          pickerTarget === 'profile' ? !!profileImage : !!identityProof
        }
        title={
          pickerTarget === 'profile' ? 'Upload Photo' : 'Upload Identity Proof'
        }
      />

      <GuardAddedModal
        visible={!!createdGuard}
        guardId={createdGuard?.guardId ?? ''}
        pin={createdGuard?.pin ?? ''}
        onDone={handleModalDone}
      />
    </KeyboardAvoidingView>
  );
};

export default AddGuardScreen;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  headerWrapper: {
    paddingHorizontal: wp(5),
    paddingTop: Platform.OS === 'ios' ? hp(0.8) : 0,
    backgroundColor: COLORS.white,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: wp(5),
    paddingTop: hp(1),
    paddingBottom: hp(4),
  },
  photoSection: {
    alignItems: 'center',
    marginBottom: hp(2.5),
  },
  photoCircle: {
    width: wp(24),
    height: wp(24),
    borderRadius: wp(12),
    backgroundColor: COLORS.avatarBg,
  },
  addPhotoTitle: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
    marginTop: hp(1.2),
  },
  addPhotoSubtitle: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.textSecondary,
    marginTop: hp(0.3),
  },
  countryPrefix: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
  },
  fieldSpacing: {
    marginBottom: hp(1.8),
  },
  dropdownSpacing: {
    marginBottom: hp(2.2),
  },
  sectionBlock: {
    marginBottom: hp(2.2),
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: hp(1.2),
  },
  sectionLabel: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.tiny,
    color: COLORS.darkText,
    marginBottom: hp(1),
  },
  selectAllText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.greenPrimary,
    marginBottom: hp(1),
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: wp(2.2),
  },
  dayChip: {
    paddingHorizontal: wp(4.5),
    paddingVertical: hp(0.85),
    borderRadius: wp(5),
    borderWidth: 1,
  },
  shiftChip: {
    paddingHorizontal: wp(5),
    paddingVertical: hp(0.95),
    borderRadius: wp(5),
    borderWidth: 1,
  },
  chipActive: {
    backgroundColor: COLORS.approvalChipActiveBg,
    borderColor: 'transparent',
  },
  chipInactive: {
    backgroundColor: COLORS.white,
    borderColor: COLORS.cardBorder,
  },
  chipText: {
    fontSize: FONTSIZE.xsmall,
    fontFamily: FONTS.REGULAR_OUTFIT,
  },
  chipTextActive: {
    color: COLORS.approvalChipActiveText,
    fontFamily: FONTS.MEDIUM_OUTFIT,
  },
  chipTextInactive: {
    color: COLORS.textSecondary,
  },
  idProofCard: {
    width: '100%',
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    borderRadius: wp(3.5),
    paddingHorizontal: wp(4),
    paddingVertical: hp(2),
    backgroundColor: COLORS.white,
    marginBottom: hp(1.5),
  },
  idProofCardUploaded: {
    borderColor: COLORS.greenPrimary,
    backgroundColor: COLORS.applicantMintEnd,
  },
  idProofTitle: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
  },
  idProofSubtitle: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.textSecondary,
    marginTop: hp(0.4),
  },
  bottomFooter: {
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.cardBorder,
    paddingHorizontal: wp(5),
    paddingTop: hp(1.4),
    paddingBottom: Platform.OS === 'ios' ? hp(3) : hp(2),
  },
  saveBtnContainer: {
    paddingTop: 0,
  },
});
