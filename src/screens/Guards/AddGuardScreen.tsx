import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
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

const GATE_OPTIONS: DropdownItem[] = [
  { id: 'Main Gate', name: 'Main Gate' },
  { id: 'Gate 2', name: 'Gate 2' },
  { id: 'Back Gate', name: 'Back Gate' },
  { id: 'Clubhouse Gate', name: 'Clubhouse Gate' },
];

const WORKING_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const SHIFTS: GuardShift[] = ['Morning', 'Evening', 'Night'];

const AddGuardScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<SCREENPARAMS>>();
  const route = useRoute<RouteProp<SCREENPARAMS, typeof ADD_GUARD_SCREEN>>();

  const [mobile, setMobile] = useState('');
  const [fullName, setFullName] = useState('');
  const [selectedGate, setSelectedGate] = useState<string | null>(null);
  const [workingDays, setWorkingDays] = useState<string[]>([
    'Mon',
    'Tue',
    'Wed',
    'Thu',
    'Fri',
  ]);
  const [selectedShift, setSelectedShift] = useState<GuardShift>('Morning');
  const [hasDocument, setHasDocument] = useState(false);
  const [createdGuard, setCreatedGuard] = useState<GuardItemData | null>(null);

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

  const handleSaveGuard = () => {
    if (mobile.trim().length < 10) {
      Alert.alert('Invalid mobile', 'Please enter a valid 10-digit mobile number.');
      return;
    }
    if (!fullName.trim()) {
      Alert.alert('Missing name', "Please enter the guard's full name.");
      return;
    }
    if (!selectedGate) {
      Alert.alert('Select gate', 'Please select a gate assignment.');
      return;
    }
    if (workingDays.length === 0) {
      Alert.alert('Working days', 'Please select at least one working day.');
      return;
    }

    const randomPin = Math.floor(1000 + Math.random() * 9000).toString();
    const newGuard: GuardItemData = {
      id: `grd-${Date.now()}`,
      guardCode: 'GRD-00X',
      name: fullName.trim(),
      gate: selectedGate,
      shift: selectedShift,
      isOnDuty: true,
      mobile: mobile.trim(),
      submittedDate: '20 Nov 2026',
      workingDays,
      pin: randomPin,
      documentName: hasDocument ? 'Identity document.pdf' : undefined,
      documentType: hasDocument ? 'Aadhaar Card' : undefined,
    };

    route.params?.onAddGuard?.(newGuard);
    setCreatedGuard(newGuard);
  };

  const handleModalDone = () => {
    setCreatedGuard(null);
    navigation.goBack();
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.headerWrapper}>
        <NoticeHeader
          title="Add guard"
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
          onPress={() =>
            Alert.alert('Add photo', 'Camera or gallery picker opened.')
          }
          style={styles.photoSection}
        >
          <View style={styles.photoCircle} />
          <Text style={styles.addPhotoTitle}>Add photo</Text>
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
          label="Gate"
          required
          data={GATE_OPTIONS}
          value={selectedGate}
          onChange={setSelectedGate}
          placeholder="Select gate"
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

        <TouchableOpacity
          activeOpacity={0.75}
          onPress={() => setHasDocument(true)}
          style={[
            styles.idProofCard,
            hasDocument && styles.idProofCardUploaded,
          ]}
        >
          <Text style={styles.idProofTitle}>
            {hasDocument ? 'Identity document.pdf attached' : 'Identity Proof'}
          </Text>
          <Text style={styles.idProofSubtitle}>
            Upload a valid government-issued identity document.
          </Text>
        </TouchableOpacity>

        <SubmitButton
          title="Save Guard"
          onPress={handleSaveGuard}
          containerStyle={styles.saveBtnContainer}
        />
      </ScrollView>

      <GuardAddedModal
        visible={!!createdGuard}
        guardId={createdGuard?.guardCode ?? 'GRD-00X'}
        pin={createdGuard?.pin ?? '6733'}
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
    paddingTop: hp(0.8),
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
  saveBtnContainer: {
    paddingTop: hp(1.5),
  },
});
