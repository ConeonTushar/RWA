import React, { useEffect, useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAndroidKeyboardHeight } from '../../../hooks';
import InputBox from '../../../components/elements/InputBox';
import CustomDropdown, {
  DropdownItem,
} from '../../../components/elements/CustomDropdown';
import SubmitButton from '../../../components/elements/SubmitButton';
import VectorIcon from '../../../components/elements/VectorIcon';
import OnboardingProgressBar from './Components/OnboardingProgressBar';
import { COLORS, FONTS, FONTSIZE } from '../../../utils/font';
import { wp, textScale, vs } from '../../../utils/helper';
import { IMAGES } from '../../../assets/Images';
import {
  REGISTRATION_STEPS_SCREEN,
  SOCIETY_ADDRESS_SCREEN,
  SOCIETY_STRUCTURE_SCREEN,
} from '../../../navigations/url';
import { SCREENPARAMS } from '../../../navigations/types';
import { useAppDispatch, useAppSelector } from '../../../stores/hooks';
import {
  fetchAmenities,
  fetchSocietyStructure,
  patchSocietyDetails,
  updateSocietyDetails,
} from './Services/SocietyRegister.slices';
import {
  selectAmenities,
  selectCreatedSocietyId,
  selectSaveDetailsLoading,
  selectSocietyStructure,
} from './Services/SocietyRegister.selector';
import { selectOnboardingProgress } from '../Services/Auth.selector';
import { showToast } from '../../../services/helper';

type SocietyStructureRouteProp = RouteProp<
  SCREENPARAMS,
  typeof SOCIETY_STRUCTURE_SCREEN
>;
type SocietyStructureNavigationProp = NativeStackNavigationProp<SCREENPARAMS>;

const SocietyStructureScreen = () => {
  const navigation = useNavigation<SocietyStructureNavigationProp>();
  const route = useRoute<SocietyStructureRouteProp>();
  const insets = useSafeAreaInsets();
  const keyboardHeight = useAndroidKeyboardHeight();
  const dispatch = useAppDispatch();

  const submitting = useAppSelector(selectSaveDetailsLoading);
  const storedSocietyId = useAppSelector(selectCreatedSocietyId);
  const onboardingProgress = useAppSelector(selectOnboardingProgress);
  const societyStructure = useAppSelector(selectSocietyStructure);
  const apiAmenities = useAppSelector(selectAmenities);
  const societyId =
    route.params?.societyId ??
    storedSocietyId ??
    onboardingProgress?.societyId ??
    onboardingProgress?.society?.id;

  useEffect(() => {
    dispatch(fetchAmenities());
  }, [dispatch]);

  useEffect(() => {
    if (societyId) {
      dispatch(fetchSocietyStructure(societyId));
    }
  }, [dispatch, societyId]);
  const amenitiesData = apiAmenities.length > 0 ? apiAmenities : [];

  const [isIndependentHouses, setIsIndependentHouses] = useState(false);
  const [numberOfTowers, setNumberOfTowers] = useState('');
  const [totalFlats, setTotalFlats] = useState('');
  const [numberOfGates, setNumberOfGates] = useState('1');
  const [gateNames, setGateNames] = useState<string[]>(['Main Gate']);
  const [selectedAmenities, setSelectedAmenities] = useState<DropdownItem[]>(
    [],
  );
  const [addGateModalVisible, setAddGateModalVisible] = useState(false);
  const [newGateName, setNewGateName] = useState('');

  useEffect(() => {
    if (!societyStructure) {
      return;
    }
    if (
      societyStructure.isIndependentHouses !== null &&
      societyStructure.isIndependentHouses !== undefined
    ) {
      setIsIndependentHouses(Boolean(societyStructure.isIndependentHouses));
    }
    if (
      societyStructure.numberOfTowersBlocks !== null &&
      societyStructure.numberOfTowersBlocks !== undefined
    ) {
      setNumberOfTowers(String(societyStructure.numberOfTowersBlocks));
    }
    if (
      societyStructure.totalFlatsHouses !== null &&
      societyStructure.totalFlatsHouses !== undefined
    ) {
      setTotalFlats(String(societyStructure.totalFlatsHouses));
    }
    if (
      societyStructure.numberOfGates !== null &&
      societyStructure.numberOfGates !== undefined &&
      Number(societyStructure.numberOfGates) > 0
    ) {
      setNumberOfGates(String(societyStructure.numberOfGates));
    }
    if (
      Array.isArray(societyStructure.gates) &&
      societyStructure.gates.length > 0
    ) {
      const parsedGates = societyStructure.gates
        .map(g => (typeof g === 'string' ? g : g?.gateName ?? g?.name ?? ''))
        .filter(Boolean);
      if (parsedGates.length > 0) {
        setGateNames(parsedGates);
      }
    }

    const rawAmenities = societyStructure.amenities;
    const rawAmenityIds = societyStructure.amenityIds;
    if (Array.isArray(rawAmenities) && rawAmenities.length > 0) {
      if (typeof rawAmenities[0] === 'object') {
        const mapped = (
          rawAmenities as Array<{
            id: number;
            name?: string;
            amenityName?: string;
          }>
        ).map(item => ({
          id: item.id,
          name: item.name ?? item.amenityName ?? String(item.id),
        }));
        setSelectedAmenities(mapped);
      } else if (apiAmenities.length > 0) {
        const ids = new Set((rawAmenities as number[]).map(Number));
        setSelectedAmenities(apiAmenities.filter(a => ids.has(Number(a.id))));
      }
    } else if (
      Array.isArray(rawAmenityIds) &&
      rawAmenityIds.length > 0 &&
      apiAmenities.length > 0
    ) {
      const ids = new Set(rawAmenityIds.map(Number));
      setSelectedAmenities(apiAmenities.filter(a => ids.has(Number(a.id))));
    }
  }, [societyStructure, apiAmenities]);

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

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!numberOfTowers.trim()) {
      newErrors.numberOfTowers = 'Please enter number of towers or blocks';
    }
    if (!totalFlats.trim()) {
      newErrors.totalFlats = 'Please enter total flats or houses';
    }
    if (!numberOfGates.trim()) {
      newErrors.numberOfGates = 'Please enter number of gates';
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

    const isEditMode = Boolean(
      route.params?.fromProfile ||
        societyStructure?.id ||
        societyStructure?.numberOfTowersBlocks !== undefined ||
        societyStructure?.totalFlatsHouses !== undefined,
    );

    try {
      const gates = gateNames.map((gateName, index) => ({
        gateName,
        isMainGate: index === 0 || gateName.toLowerCase() === 'main gate',
      }));
      const amenityIds = selectedAmenities
        .map(item => Number(item.id))
        .filter(id => !Number.isNaN(id));

      const detailsPayload = {
        societyId,
        isIndependentHouses,
        numberOfTowersBlocks: Number(numberOfTowers.trim()),
        totalFlatsHouses: Number(totalFlats.trim()),
        numberOfGates: Number(numberOfGates.trim()),
        gates,
        amenityIds,
      };

      const result = await dispatch(
        isEditMode
          ? patchSocietyDetails(detailsPayload)
          : updateSocietyDetails(detailsPayload),
      ).unwrap();

      showToast({
        type: 'success',
        title:
          result?.message ||
          (isEditMode
            ? 'Society structure updated successfully'
            : 'Society structure saved successfully'),
      });
      if (route.params?.fromProfile) {
        dispatch(fetchSocietyStructure(societyId));
        navigation.goBack();
        return;
      }
      navigation.navigate(
        SOCIETY_ADDRESS_SCREEN,
        societyId ? { societyId } : undefined,
      );
    } catch (err: any) {
      const errorMessage =
        typeof err === 'string'
          ? err
          : isEditMode
            ? 'Failed to update society structure. Please try again.'
            : 'Failed to save society structure. Please try again.';
      showToast({
        type: 'error',
        title: errorMessage,
      });
    }
  };

  const handleAddGate = () => {
    if (newGateName.trim()) {
      setGateNames(prev => [...prev, newGateName.trim()]);
      setNewGateName('');
      setAddGateModalVisible(false);
    }
  };

  const handleRemoveGate = (index: number) => {
    if (gateNames.length > 1) {
      setGateNames(prev => prev.filter((_, i) => i !== index));
    }
  };

  const handleAmenitySelect = (amenityId: string | number) => {
    const item = amenitiesData.find(a => a.id === amenityId);
    if (item && !selectedAmenities.some(a => a.id === item.id)) {
      setSelectedAmenities(prev => [...prev, item]);
    }
  };

  const handleRemoveAmenity = (amenityId: string | number) => {
    setSelectedAmenities(prev => prev.filter(a => a.id !== amenityId));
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
              {/* Independent Houses Toggle Row */}
              <View style={styles.toggleRow}>
                <View style={styles.toggleTextContainer}>
                  <Text style={styles.toggleTitle}>
                    My society has independent houses, not towers
                  </Text>
                  <Text style={styles.toggleSubtitle}>
                    Enable this for independent houses or plots.
                  </Text>
                </View>

                <TouchableOpacity
                  style={[
                    styles.togglePill,
                    isIndependentHouses && styles.togglePillActive,
                  ]}
                  activeOpacity={0.85}
                  onPress={() => setIsIndependentHouses(prev => !prev)}
                >
                  <Text style={styles.togglePillText}>
                    {isIndependentHouses ? 'Yes' : 'No'}
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Towers or Blocks Input */}
              <InputBox
                label={
                  isIndependentHouses
                    ? 'Number of blocks or phases'
                    : 'Number of towers or blocks'
                }
                required
                value={numberOfTowers}
                onChangeText={text => {
                  setNumberOfTowers(text);
                  clearError('numberOfTowers');
                }}
                placeholder="Enter number of towers or blocks"
                placeholderTextColor={COLORS.placeholder}
                keyboardType="numeric"
                error={errors.numberOfTowers}
                containerStyle={styles.inputSpacing}
              />

              {/* Total Flats or Houses */}
              <InputBox
                label="Total flats or houses"
                required
                value={totalFlats}
                onChangeText={text => {
                  setTotalFlats(text);
                  clearError('totalFlats');
                }}
                placeholder="Enter total number of flats or houses"
                placeholderTextColor={COLORS.placeholder}
                keyboardType="numeric"
                error={errors.totalFlats}
                containerStyle={styles.inputSpacing}
              />

              {/* Number of Gates */}
              <InputBox
                label="Number of gates"
                required
                value={numberOfGates}
                onChangeText={text => {
                  setNumberOfGates(text);
                  clearError('numberOfGates');
                }}
                placeholder="Number of gates"
                placeholderTextColor={COLORS.placeholder}
                keyboardType="numeric"
                error={errors.numberOfGates}
                containerStyle={styles.inputSpacing}
              />

              {/* Gate Names Section */}
              <View style={styles.gateSection}>
                <Text style={styles.sectionHeader}>Gate Names</Text>
                <View style={styles.chipsRow}>
                  {gateNames.map((gate, index) => (
                    <View key={index} style={styles.greenChip}>
                      <Text style={styles.greenChipText}>{gate}</Text>
                      {gateNames.length > 1 && (
                        <TouchableOpacity
                          style={styles.chipRemoveBtn}
                          activeOpacity={0.7}
                          hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                          onPress={() => handleRemoveGate(index)}
                        >
                          <VectorIcon
                            type="Feather"
                            name="x"
                            size={wp(3.4)}
                            color={COLORS.badgeGreenText}
                          />
                        </TouchableOpacity>
                      )}
                    </View>
                  ))}

                  <TouchableOpacity
                    style={styles.addChip}
                    activeOpacity={0.7}
                    onPress={() => setAddGateModalVisible(true)}
                  >
                    <Text style={styles.addChipText}>+ Add</Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* Amenities Dropdown */}
              <CustomDropdown
                label="Amenities"
                data={amenitiesData}
                value={null}
                onChange={val => handleAmenitySelect(val)}
                placeholder="Search Amenities"
                containerStyle={styles.inputSpacing}
              />

              {/* Selected Amenities Chips */}
              {selectedAmenities.length > 0 && (
                <View style={styles.amenitiesChipsContainer}>
                  {selectedAmenities.map(amenity => (
                    <View key={String(amenity.id)} style={styles.greenChip}>
                      <Text style={styles.greenChipText}>{amenity.name}</Text>
                      <TouchableOpacity
                        style={styles.chipRemoveBtn}
                        activeOpacity={0.7}
                        hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                        onPress={() => handleRemoveAmenity(amenity.id)}
                      >
                        <VectorIcon
                          type="Feather"
                          name="x"
                          size={wp(3.4)}
                          color={COLORS.badgeGreenText}
                        />
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              )}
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

      {/* Add Gate Name Modal */}
      <Modal
        visible={addGateModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setAddGateModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalBackdrop}
        >
          <View style={styles.addGateModalCard}>
            <Text style={styles.modalTitle}>Add Gate Name</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="e.g. Back Gate, North Gate"
              placeholderTextColor={COLORS.placeholder}
              value={newGateName}
              onChangeText={setNewGateName}
              autoFocus
            />
            <View style={styles.modalActionsRow}>
              <TouchableOpacity
                style={styles.modalCancelButton}
                onPress={() => {
                  setNewGateName('');
                  setAddGateModalVisible(false);
                }}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalAddButton}
                onPress={handleAddGate}
              >
                <Text style={styles.modalAddText}>Add</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
};

export default SocietyStructureScreen;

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
    lineHeight: textScale(16),
  },
  formContainer: {
    width: '100%',
    marginTop: vs(8),
  },
  inputSpacing: {
    marginBottom: vs(16),
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: vs(16),
    marginTop: vs(4),
  },
  toggleTextContainer: {
    flex: 1,
    marginRight: wp(3),
  },
  toggleTitle: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.minTiny,
    color: COLORS.darkText,
    lineHeight: textScale(16),
  },
  toggleSubtitle: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.minTiny,
    color: COLORS.textSecondary,
    marginTop: vs(2),
  },
  togglePill: {
    backgroundColor: COLORS.darkBtn,
    paddingHorizontal: wp(1.5),
    paddingVertical: vs(2),
    borderRadius: 20,
    minWidth: wp(12),
    alignItems: 'center',
    justifyContent: 'center',
  },
  togglePillActive: {
    backgroundColor: COLORS.greenPrimary,
  },
  togglePillText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.minTiny,
    color: COLORS.white,
  },
  gateSection: {
    marginTop: vs(4),
    marginBottom: vs(10),
  },
  sectionHeader: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.minTiny,
    color: COLORS.darkText,
    lineHeight: textScale(16),
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  greenChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(1.5),
    backgroundColor: COLORS.badgeGreenBg,
    paddingHorizontal: wp(3.8),
    paddingVertical: vs(4),
    borderRadius: 20,
    marginRight: wp(2.5),
    marginBottom: vs(6),
  },
  chipRemoveBtn: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  greenChipText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.badgeGreenText,
  },
  addChip: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.inputBorder,
    paddingHorizontal: wp(4.5),
    paddingVertical: vs(4),
    borderRadius: 20,
    marginBottom: vs(8),
  },
  addChipText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
  },
  amenitiesChipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: vs(2),
    marginBottom: vs(12),
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: wp(6),
  },
  addGateModalCard: {
    width: '100%',
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: wp(5),
  },
  modalTitle: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
    marginBottom: vs(12),
  },
  modalInput: {
    borderWidth: 1,
    borderColor: COLORS.inputBorder,
    borderRadius: 10,
    paddingHorizontal: wp(3.5),
    paddingVertical: vs(10),
    fontSize: FONTSIZE.tiny,
    fontFamily: FONTS.REGULAR_OUTFIT,
    color: COLORS.darkText,
    marginBottom: vs(16),
  },
  modalActionsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  modalCancelButton: {
    paddingVertical: vs(8),
    paddingHorizontal: wp(4),
    marginRight: wp(2),
  },
  modalCancelText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.tiny,
    color: COLORS.textSecondary,
  },
  modalAddButton: {
    backgroundColor: COLORS.darkBtn,
    paddingVertical: vs(8),
    paddingHorizontal: wp(5),
    borderRadius: 10,
  },
  modalAddText: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.tiny,
    color: COLORS.white,
  },
});
