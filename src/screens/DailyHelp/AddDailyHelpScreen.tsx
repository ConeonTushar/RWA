import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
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
import VectorIcon from '../../components/elements/VectorIcon';
import { NoticeHeader } from '../../components/notices';
import {
  DailyHelpItemData,
  ExistingHelperInfo,
  ExistingHelperModal,
} from '../../components/dailyHelp';
import {
  ADD_DAILY_HELP_SCREEN,
  HELPER_ACCESS_PASS_SCREEN,
} from '../../navigations/url';
import { SCREENPARAMS } from '../../navigations/types';
import { useAppDispatch, useAppSelector } from '../../stores/hooks';
import { showToast } from '../../services/helper';
import { selectSocietyId } from '../Onboarding/Services/Auth.selector';
import { fetchResidentUsers } from '../Residents/Services/ResidentsSlices';
import { selectResidentUsers } from '../Residents/Services/ResidentsSelectors';
import {
  checkExistingDailyHelper,
  createDailyHelper,
  fetchDailyHelpWorkTypes,
} from './Services/DailyHelpSlices';
import {
  selectCheckingExistingDailyHelper,
  selectCreatingDailyHelper,
  selectDailyHelpWorkTypes,
} from './Services/DailyHelpSelectors';
import { DailyHelpPassData } from './Services/DailyHelpTypes';

const WORKING_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const DEFAULT_WORK_TYPES: DropdownItem[] = [
  { id: 'maid', name: 'Maid' },
  { id: 'cook', name: 'Cook' },
  { id: 'driver', name: 'Driver' },
  { id: 'nanny', name: 'Nanny' },
  { id: 'gardener', name: 'Gardener' },
  { id: 'plumber', name: 'Plumber' },
  { id: 'electrician', name: 'Electrician' },
  { id: 'car_cleaner', name: 'Car Cleaner' },
  { id: 'milk_delivery', name: 'Milk Delivery' },
  { id: 'newspaper', name: 'Newspaper' },
  { id: 'other', name: 'Other' },
];

const ARRIVAL_TIMES = [
  '07:00 AM',
  '08:00 AM',
  '09:00 AM',
  '10:00 AM',
  '11:00 AM',
  '12:00 PM',
  '04:00 PM',
  '06:00 PM',
];

const formatWorkType = (workType?: string | null): string => {
  if (!workType) return 'Helper';
  return workType.charAt(0).toUpperCase() + workType.slice(1);
};

const formatWorkingDaysLabel = (days: string[]): string => {
  if (days.length === 7) return 'Mon – Sun';
  if (
    days.length === 6 &&
    ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].every(d => days.includes(d))
  ) {
    return 'Mon – Sat';
  }
  if (
    days.length === 5 &&
    ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].every(d => days.includes(d))
  ) {
    return 'Mon – Fri';
  }
  return days.join(', ');
};

const AddDailyHelpScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<SCREENPARAMS>>();
  const route =
    useRoute<RouteProp<SCREENPARAMS, typeof ADD_DAILY_HELP_SCREEN>>();
  const dispatch = useAppDispatch();

  const societyId = useAppSelector(selectSocietyId);
  const residentUsers = useAppSelector(selectResidentUsers);
  const apiWorkTypes = useAppSelector(selectDailyHelpWorkTypes);
  const checkingExisting = useAppSelector(selectCheckingExistingDailyHelper);
  const creating = useAppSelector(selectCreatingDailyHelper);

  const [mobile, setMobile] = useState('');
  const [fullName, setFullName] = useState('');
  const [workType, setWorkType] = useState<string | null>(null);
  const [selectedResidentId, setSelectedResidentId] = useState<string | null>(
    null,
  );
  const [workingDays, setWorkingDays] = useState<string[]>([
    'Mon',
    'Tue',
    'Wed',
    'Thu',
    'Fri',
  ]);
  const [arrivalTime, setArrivalTime] = useState('');
  const [isTimeModalVisible, setIsTimeModalVisible] = useState(false);
  const [profileImage, setProfileImage] = useState<PickedImage | null>(null);
  const [identityProof, setIdentityProof] = useState<PickedImage | null>(null);
  const [pickerTarget, setPickerTarget] = useState<'profile' | 'identity'>(
    'profile',
  );
  const [isPickerVisible, setIsPickerVisible] = useState(false);
  const pickerTargetRef = useRef<'profile' | 'identity'>('profile');

  const openImagePicker = (target: 'profile' | 'identity') => {
    pickerTargetRef.current = target;
    setPickerTarget(target);
    setIsPickerVisible(true);
  };
  const [existingHelper, setExistingHelper] =
    useState<ExistingHelperInfo | null>(null);
  const [existingHelperId, setExistingHelperId] = useState<number | null>(null);

  useEffect(() => {
    if (societyId) {
      dispatch(fetchDailyHelpWorkTypes({ societyId }));
      if (residentUsers.length === 0) {
        dispatch(fetchResidentUsers({ societyId, page: 1, limit: 100 }));
      }
    }
  }, [dispatch, societyId, residentUsers.length]);

  const workTypeOptions: DropdownItem[] = useMemo(() => {
    if (apiWorkTypes.length === 0) {
      return DEFAULT_WORK_TYPES;
    }
    return apiWorkTypes.map(item => ({
      id: item.value,
      name: item.label,
    }));
  }, [apiWorkTypes]);

  const flatResidentOptions: DropdownItem[] = useMemo(() => {
    return residentUsers
      .filter(u => u.flatId !== null && u.flatId !== undefined)
      .map(u => {
        const flatLabel = u.flatNumber
          ? u.towerName
            ? `${u.towerName}-${u.flatNumber}`
            : u.flatNumber
          : `Flat ${u.flatId}`;
        return {
          id: String(u.id),
          name: `${flatLabel} · ${u.name}`,
        };
      });
  }, [residentUsers]);

  const selectedResident = useMemo(
    () =>
      residentUsers.find(u => String(u.id) === String(selectedResidentId)) ??
      null,
    [residentUsers, selectedResidentId],
  );

  const allDaysSelected = useMemo(
    () => workingDays.length === WORKING_DAYS.length,
    [workingDays],
  );

  const handleToggleDay = (day: string) => {
    setWorkingDays(prev =>
      prev.includes(day) ? prev.filter(item => item !== day) : [...prev, day],
    );
  };

  const handleSelectAllDays = () => {
    setWorkingDays(allDaysSelected ? [] : [...WORKING_DAYS]);
  };

  const navigateToPass = (created: DailyHelpPassData) => {
    const roleLabel = formatWorkType(created.workType);
    const newHelper: DailyHelpItemData = {
      id: String(created.assignmentId),
      assignmentId: created.assignmentId,
      helperId: created.helperId,
      societyId: created.societyId,
      societyName: created.societyName,
      flatId: created.flatId,
      residentMemberId: created.residentMemberId,
      applicationCode: created.passNumber || `DH-${created.assignmentId}`,
      name: created.helperName,
      role: roleLabel,
      flats: created.flatId ? `Flat ${created.flatId}` : '-',
      mobile: created.mobile ? `+91 ${created.mobile}` : '-',
      submittedBy: created.flatId ? `Flat ${created.flatId}` : 'RWA',
      submittedDate: created.createdAt
        ? moment(created.createdAt).format('DD MMM YYYY')
        : moment().format('DD MMM YYYY'),
      status: 'approved',
      documentName: identityProof?.name || 'Identity document',
      documentType: 'Aadhaar',
      profileImage: created.profileImage || profileImage?.uri,
      workingDays: created.workingDays,
      arrivalTime: created.arrivalTime,
    };

    route.params?.onAddHelper?.(newHelper);

    navigation.replace(HELPER_ACCESS_PASS_SCREEN, {
      assignmentId: created.assignmentId,
      passData: {
        name: created.helperName,
        role: roleLabel,
        helperId: created.passNumber || `DH-${created.assignmentId}`,
        societyName: created.societyName || '-',
        workingDays: formatWorkingDaysLabel(
          created.workingDays?.length ? created.workingDays : workingDays,
        ),
        statusText:
          created.passStatus === 'active' ? 'Pass Active' : 'Pass Inactive',
        profileImage: created.profileImage || profileImage?.uri,
        qrToken: created.qrToken,
        passNumber: created.passNumber,
        application: {
          id: newHelper.id,
          assignmentId: created.assignmentId,
          applicationCode: newHelper.applicationCode,
          name: newHelper.name,
          submittedBy: newHelper.submittedBy,
          mobile: newHelper.mobile,
          role: newHelper.role,
          flatsServed: newHelper.flats,
          submittedDate: newHelper.submittedDate,
          status: 'approved',
          documentName: newHelper.documentName,
          documentType: newHelper.documentType,
          profileImage: newHelper.profileImage,
          societyName: created.societyName,
          workingDays: created.workingDays,
        },
      },
    });
  };

  const submitHelperCreation = async (helperIdToAssign?: number) => {
    if (!selectedResident?.flatId) {
      Alert.alert('Missing flat', 'Please select a flat / resident.');
      return;
    }
    if (workingDays.length === 0) {
      Alert.alert(
        'Missing working days',
        'Please select at least one working day.',
      );
      return;
    }

    const formattedArrivalTime = arrivalTime
      ? moment(arrivalTime, 'hh:mm A').format('HH:mm:ss')
      : undefined;

    const cleanMobile = mobile.replace(/\D/g, '').slice(-10);

    const payload = helperIdToAssign
      ? {
          helperId: helperIdToAssign,
          flatId: Number(selectedResident.flatId),
          residentMemberId: Number(selectedResident.id),
          workingDays,
          ...(formattedArrivalTime
            ? { arrivalTime: formattedArrivalTime }
            : {}),
          entryRule: 'auto_entry',
          notifyOnEntry: true,
          notifyOnExit: true,
        }
      : {
          helperName: fullName.trim(),
          mobile: cleanMobile,
          workType: workType || 'maid',
          profileImage: profileImage?.uri || null,
          identityProofType: 'aadhaar',
          identityProof: identityProof?.uri || null,
          flatId: Number(selectedResident.flatId),
          residentMemberId: Number(selectedResident.id),
          workingDays,
          ...(formattedArrivalTime
            ? { arrivalTime: formattedArrivalTime }
            : {}),
          entryRule: 'auto_entry',
          notifyOnEntry: true,
          notifyOnExit: true,
          validFrom: moment().format('YYYY-MM-DD'),
          validUntil: moment().add(1, 'year').format('YYYY-MM-DD'),
        };

    const result = await dispatch(createDailyHelper(payload));

    if (createDailyHelper.fulfilled.match(result)) {
      showToast({
        type: 'success',
        title: 'Daily helper added',
        message: `${result.payload.helperName} has been added and pass created.`,
      });
      navigateToPass(result.payload);
    } else {
      Alert.alert(
        'Failed to Add Helper',
        (result.payload as string) || 'Something went wrong.',
      );
    }
  };

  const handleSaveAndCreatePass = async () => {
    const cleanMobile = mobile.replace(/\D/g, '');
    if (cleanMobile.length !== 10) {
      Alert.alert(
        'Invalid mobile',
        'Please enter a valid 10-digit mobile number.',
      );
      return;
    }

    if (!selectedResident?.flatId) {
      Alert.alert('Missing flat', 'Please select a flat / resident.');
      return;
    }

    if (workingDays.length === 0) {
      Alert.alert(
        'Missing working days',
        'Please select at least one working day.',
      );
      return;
    }

    const checkResult = await dispatch(
      checkExistingDailyHelper({
        mobile: cleanMobile,
        flatId: Number(selectedResident.flatId),
      }),
    );

    if (checkExistingDailyHelper.fulfilled.match(checkResult)) {
      const { exists, helper, assignment } = checkResult.payload;
      if (exists && helper) {
        if (assignment) {
          Alert.alert(
            'Already Assigned',
            `${helper.helperName} is already assigned to this flat (Status: ${assignment.status}).`,
          );
          return;
        }
        setExistingHelperId(helper.helperId);
        setExistingHelper({
          name: helper.helperName,
          role: formatWorkType(helper.workType),
          profileImage: helper.profileImage || undefined,
        });
        return;
      }
    }

    if (!fullName.trim()) {
      Alert.alert('Missing name', "Please enter the helper's full name.");
      return;
    }
    if (!workType) {
      Alert.alert('Missing work type', 'Please select a work type.');
      return;
    }

    await submitHelperCreation();
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? hp(1) : 0}
    >
      <View style={styles.headerWrapper}>
        <NoticeHeader
          title="Add Daily Help"
          onBackPress={() => navigation.goBack()}
        />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <TouchableOpacity
          activeOpacity={0.75}
          onPress={() => openImagePicker('profile')}
          style={styles.photoSection}
        >
          {profileImage?.uri ? (
            <Image
              source={{ uri: profileImage.uri }}
              style={styles.photoCircle}
            />
          ) : (
            <View style={styles.photoCircle}>
              <VectorIcon
                type="Feather"
                name="user"
                size={wp(10)}
                color={COLORS.textSecondary}
              />
            </View>
          )}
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

        <CustomDropdown
          label="Work Type"
          required
          data={workTypeOptions}
          value={workType}
          onChange={val => setWorkType(String(val))}
          placeholder="Select work type"
          containerStyle={styles.dropdownSpacing}
        />

        <CustomDropdown
          label="Flat / Resident"
          required
          data={flatResidentOptions}
          value={selectedResidentId}
          onChange={val => setSelectedResidentId(String(val))}
          placeholder="Select flat & resident"
          containerStyle={styles.dropdownSpacing}
        />

        {/* Working Days */}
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

        {/* Usual Arrival Time (Optional) */}
        <View style={styles.arrivalWrapper}>
          <View style={styles.floatingLabelPill}>
            <Text style={styles.floatingLabelText}>
              Usual Arrival Time (Optional)
            </Text>
          </View>
          <TouchableOpacity
            activeOpacity={0.75}
            onPress={() => setIsTimeModalVisible(true)}
            style={styles.arrivalBox}
          >
            <Text
              style={[
                styles.arrivalValueText,
                !arrivalTime && styles.arrivalPlaceholder,
              ]}
            >
              {arrivalTime || 'Select arrival time'}
            </Text>
            <VectorIcon
              type="Feather"
              name="clock"
              size={wp(4.6)}
              color={COLORS.textSecondary}
            />
          </TouchableOpacity>
        </View>

        {/* Identity Proof */}
        <TouchableOpacity
          activeOpacity={0.75}
          onPress={() => openImagePicker('identity')}
          style={[
            styles.identityCard,
            identityProof?.uri && styles.identityCardUploaded,
          ]}
        >
          <View style={styles.identityIconWrap}>
            {identityProof?.uri ? (
              <Image
                source={{ uri: identityProof.uri }}
                style={styles.identityPreview}
              />
            ) : (
              <VectorIcon
                type="Feather"
                name="file-text"
                size={wp(5)}
                color={COLORS.textSecondary}
              />
            )}
          </View>
          <View style={styles.identityTextWrap}>
            <Text style={styles.identityTitle}>Identity Proof</Text>
            <Text style={styles.identitySubtitle} numberOfLines={1}>
              {identityProof?.name
                ? identityProof.name
                : 'Upload a valid government-issued identity document.'}
            </Text>
          </View>
          <VectorIcon
            type="Feather"
            name={identityProof?.uri ? 'check-circle' : 'upload'}
            size={wp(4.6)}
            color={
              identityProof?.uri ? COLORS.greenPrimary : COLORS.textSecondary
            }
          />
        </TouchableOpacity>
      </ScrollView>

      <View style={styles.bottomFooter}>
        <SubmitButton
          title="Save & Create Pass"
          onPress={handleSaveAndCreatePass}
          loading={checkingExisting || creating}
          disabled={checkingExisting || creating}
          containerStyle={styles.submitContainer}
          buttonStyle={styles.submitBtn}
        />
      </View>

      {/* Arrival Time Picker Modal */}
      <Modal
        visible={isTimeModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsTimeModalVisible(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setIsTimeModalVisible(false)}
        >
          <Pressable style={styles.modalCard} onPress={() => {}}>
            <Text style={styles.modalTitle}>Select Arrival Time</Text>
            {ARRIVAL_TIMES.map(time => {
              const isSelected = arrivalTime === time;
              return (
                <TouchableOpacity
                  key={time}
                  activeOpacity={0.75}
                  onPress={() => {
                    setArrivalTime(time);
                    setIsTimeModalVisible(false);
                  }}
                  style={[
                    styles.modalOption,
                    isSelected && styles.modalOptionSelected,
                  ]}
                >
                  <Text
                    style={[
                      styles.modalOptionText,
                      isSelected && styles.modalOptionTextSelected,
                    ]}
                  >
                    {time}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </Pressable>
        </Pressable>
      </Modal>

      {/* Existing Helper Found Modal */}
      <ExistingHelperModal
        visible={existingHelper !== null}
        helper={existingHelper}
        onCancel={() => {
          setExistingHelper(null);
          setExistingHelperId(null);
        }}
        onAddHelper={() => {
          const helperIdToUse = existingHelperId;
          setExistingHelper(null);
          setExistingHelperId(null);
          if (helperIdToUse) {
            submitHelperCreation(helperIdToUse);
          }
        }}
      />

      <ImagePickerModal
        visible={isPickerVisible}
        onClose={() => setIsPickerVisible(false)}
        title={
          pickerTarget === 'identity' ? 'Upload Identity Proof' : 'Helper Photo'
        }
        onImagePicked={img => {
          if (pickerTargetRef.current === 'profile') {
            setProfileImage(img);
          } else {
            setIdentityProof(img);
          }
        }}
      />
    </KeyboardAvoidingView>
  );
};

export default AddDailyHelpScreen;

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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: wp(5),
    paddingTop: hp(1.2),
    paddingBottom: hp(2.5),
  },
  photoSection: {
    alignItems: 'center',
    marginBottom: hp(2.4),
  },
  photoCircle: {
    width: wp(25),
    height: wp(25),
    borderRadius: wp(12.5),
    backgroundColor: COLORS.avatarBg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: hp(1.2),
  },
  addPhotoSubtitle: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.textSecondary,
  },
  fieldSpacing: {
    marginBottom: hp(1.8),
  },
  dropdownSpacing: {
    marginBottom: hp(2),
  },
  countryPrefix: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
    marginRight: wp(1),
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
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.textSecondary,
  },
  selectAllText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.greenPrimary,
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
    minWidth: wp(18.5),
    alignItems: 'center',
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
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
  },
  chipTextActive: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    color: COLORS.approvalChipActiveText,
  },
  chipTextInactive: {
    color: COLORS.textSecondary,
  },
  arrivalWrapper: {
    marginBottom: hp(2),
    position: 'relative',
  },
  floatingLabelPill: {
    position: 'absolute',
    top: -hp(1),
    left: wp(3.5),
    zIndex: 1,
    backgroundColor: COLORS.white,
    paddingHorizontal: wp(1.5),
  },
  floatingLabelText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.vtiny + 1,
    color: COLORS.textSecondary,
  },
  arrivalBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: COLORS.inputBorder,
    borderRadius: wp(3),
    paddingHorizontal: wp(4),
    height: hp(6),
    backgroundColor: COLORS.white,
  },
  arrivalValueText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
  },
  arrivalPlaceholder: {
    color: COLORS.placeholder,
  },
  identityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    borderRadius: wp(3),
    paddingHorizontal: wp(4),
    paddingVertical: hp(1.6),
    backgroundColor: COLORS.white,
    marginBottom: hp(1.5),
    gap: wp(3),
  },
  identityCardUploaded: {
    borderColor: COLORS.greenPrimary,
  },
  identityIconWrap: {
    width: wp(10),
    height: wp(10),
    borderRadius: wp(2.5),
    backgroundColor: COLORS.lightGrey,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  identityPreview: {
    width: '100%',
    height: '100%',
  },
  identityTextWrap: {
    flex: 1,
  },
  identityTitle: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
  },
  identitySubtitle: {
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
  submitContainer: {
    paddingTop: 0,
    paddingBottom: 30,
  },
  submitBtn: {
    borderRadius: wp(3.5),
    backgroundColor: COLORS.darkBtn,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 15, 17, 0.35)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: wp(10),
  },
  modalCard: {
    width: '100%',
    backgroundColor: COLORS.white,
    borderRadius: wp(4),
    padding: wp(5),
  },
  modalTitle: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.l2,
    color: COLORS.darkText,
    marginBottom: hp(1.2),
  },
  modalOption: {
    paddingVertical: hp(1.2),
    paddingHorizontal: wp(3.5),
    borderRadius: wp(2.5),
    marginBottom: hp(0.5),
  },
  modalOptionSelected: {
    backgroundColor: COLORS.approvalChipActiveBg,
  },
  modalOptionText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
  },
  modalOptionTextSelected: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    color: COLORS.approvalChipActiveText,
  },
});
