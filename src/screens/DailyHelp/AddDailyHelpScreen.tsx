import React, { useMemo, useState } from 'react';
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

const WORKING_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const WORK_TYPES: DropdownItem[] = [
  { id: 'Housekeeping', name: 'Housekeeping' },
  { id: 'Maid', name: 'Maid' },
  { id: 'Cook', name: 'Cook' },
  { id: 'Driver', name: 'Driver' },
  { id: 'Gardener', name: 'Gardener' },
  { id: 'Nanny', name: 'Nanny' },
];

const ARRIVAL_TIMES = [
  '07:00 AM',
  '08:00 AM',
  '09:00 AM',
  '10:00 AM',
  '11:00 AM',
  '04:00 PM',
  '06:00 PM',
];

// Mock registry of existing community helpers by mobile number
const EXISTING_COMMUNITY_HELPERS: Record<string, ExistingHelperInfo> = {
  '9876543210': {
    name: 'Ramesh Kumar',
    role: 'Maid',
  },
  '9822055667': {
    name: 'Ramesh Kumar',
    role: 'Driver',
  },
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

  const [mobile, setMobile] = useState('');
  const [fullName, setFullName] = useState('');
  const [workType, setWorkType] = useState<string | null>(null);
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
  const [pickerTarget, setPickerTarget] = useState<
    'profile' | 'identity' | null
  >(null);
  const [existingHelper, setExistingHelper] =
    useState<ExistingHelperInfo | null>(null);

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

  const completeAndOpenPass = (
    helperName: string,
    helperRole: string,
    helperImage?: string,
  ) => {
    const cleanMobile = mobile.replace(/\D/g, '').slice(-10) || '9876543210';
    const helperCode = `CH-${Math.floor(10000 + Math.random() * 89999)}`;

    const newHelper: DailyHelpItemData = {
      id: `dh-${Date.now()}`,
      applicationCode: helperCode,
      name: helperName,
      role: helperRole,
      flats: 'B-402',
      mobile: `+91 ${cleanMobile.slice(0, 5)} ${cleanMobile.slice(5)}`,
      submittedBy: 'Flat B-402',
      submittedDate: moment().format('DD MMM YYYY'),
      status: 'approved',
      documentName: identityProof?.name || 'Identity document.pdf',
      documentType: 'Aadhaar Card',
      profileImage: helperImage || profileImage?.uri,
    };

    route.params?.onAddHelper?.(newHelper);

    navigation.replace(HELPER_ACCESS_PASS_SCREEN, {
      passData: {
        name: newHelper.name,
        role: newHelper.role,
        helperId: newHelper.applicationCode,
        societyName: 'Omaxe Palm Residences',
        workingDays: formatWorkingDaysLabel(workingDays),
        statusText: 'Pass Active',
        profileImage: newHelper.profileImage,
        application: {
          id: newHelper.id,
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
        },
      },
    });
  };

  const handleSaveAndCreatePass = () => {
    const cleanMobile = mobile.replace(/\D/g, '');
    if (cleanMobile.length !== 10) {
      Alert.alert('Invalid mobile', 'Please enter a valid 10-digit mobile number.');
      return;
    }
    const foundExisting = EXISTING_COMMUNITY_HELPERS[cleanMobile];
    if (foundExisting) {
      setExistingHelper(foundExisting);
      return;
    }

    if (!fullName.trim()) {
      Alert.alert('Missing name', "Please enter the helper's full name.");
      return;
    }
    if (!workType) {
      Alert.alert('Missing work type', 'Please select a work type.');
      return;
    }
    if (workingDays.length === 0) {
      Alert.alert('Missing working days', 'Please select at least one working day.');
      return;
    }

    completeAndOpenPass(fullName.trim(), workType);
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.headerWrapper}>
        <NoticeHeader
          title="Add Daily Help"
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
          onPress={() => setPickerTarget('profile')}
          style={styles.photoSection}
        >
          {profileImage?.uri ? (
            <Image
              source={{ uri: profileImage.uri }}
              style={styles.photoCircle}
            />
          ) : (
            <View style={styles.photoCircle} />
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
          data={WORK_TYPES}
          value={workType}
          onChange={val => setWorkType(String(val))}
          placeholder="Select work type"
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
                      selected ? styles.chipTextActive : styles.chipTextInactive,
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
          onPress={() => setPickerTarget('identity')}
          style={styles.identityCard}
        >
          <Text style={styles.identityTitle}>Identity Proof</Text>
          <Text style={styles.identitySubtitle} numberOfLines={1}>
            {identityProof?.name
              ? identityProof.name
              : 'Upload a valid government-issued identity document.'}
          </Text>
        </TouchableOpacity>

        <SubmitButton
          title="Save & Create Pass"
          onPress={handleSaveAndCreatePass}
          containerStyle={styles.submitContainer}
          buttonStyle={styles.submitBtn}
        />
      </ScrollView>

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
        onCancel={() => setExistingHelper(null)}
        onAddHelper={() => {
          const selected = existingHelper;
          setExistingHelper(null);
          if (selected) {
            completeAndOpenPass(
              selected.name,
              selected.role,
              selected.profileImage,
            );
          }
        }}
      />

      <ImagePickerModal
        visible={pickerTarget !== null}
        onClose={() => setPickerTarget(null)}
        title={
          pickerTarget === 'identity'
            ? 'Upload Identity Proof'
            : 'Helper Photo'
        }
        onImagePicked={img => {
          if (pickerTarget === 'profile') {
            setProfileImage(img);
          } else if (pickerTarget === 'identity') {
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
    paddingTop: hp(0.8),
    backgroundColor: COLORS.white,
  },
  scrollContent: {
    paddingHorizontal: wp(5),
    paddingTop: hp(1.2),
    paddingBottom: hp(5),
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
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    borderRadius: wp(3),
    paddingHorizontal: wp(4),
    paddingVertical: hp(1.6),
    backgroundColor: COLORS.white,
    marginBottom: hp(3),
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
  submitContainer: {
    paddingTop: hp(1),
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
