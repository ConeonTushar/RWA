import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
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
import DateTimePicker, {
  DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import ImagePickerModal, { PickedImage } from '../../utils/ImagePickerModal';
import { NoticeHeader } from '../../components/notices';
import InputBox from '../../components/elements/InputBox';
import SubmitButton from '../../components/elements/SubmitButton';
import VectorIcon from '../../components/elements/VectorIcon';
import { ADD_PROMOTION_BANNER_SCREEN } from '../../navigations/url';
import { SCREENPARAMS } from '../../navigations/types';
import { ResidentBannerStatus } from './types';
import { useAppDispatch, useAppSelector } from '../../stores/hooks';
import { selectSocietyId } from '../Onboarding/Services/Auth.selector';
import {
  selectCreatingResidentBanner,
  selectResidentBannerDetailLoading,
  selectSelectedResidentBanner,
  selectUpdatingResidentBanner,
} from './Services/PromotionBannerSelectors';
import {
  clearSelectedBanner,
  createResidentBanner,
  fetchResidentBannerById,
  updateResidentBanner,
} from './Services/PromotionBannerSlices';
import { showToast } from '../../services/helper';

type AddBannerRouteProp = RouteProp<
  SCREENPARAMS,
  typeof ADD_PROMOTION_BANNER_SCREEN
>;

const STATUS_OPTIONS: ResidentBannerStatus[] = ['active', 'inactive'];

const AddPromotionBannerScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<SCREENPARAMS>>();
  const route = useRoute<AddBannerRouteProp>();
  const dispatch = useAppDispatch();

  const societyId = useAppSelector(selectSocietyId);
  const creatingBanner = useAppSelector(selectCreatingResidentBanner);
  const updatingBanner = useAppSelector(selectUpdatingResidentBanner);
  const selectedBanner = useAppSelector(selectSelectedResidentBanner);
  const detailLoading = useAppSelector(selectResidentBannerDetailLoading);
  const editingBanner = route.params?.banner;
  const isEditMode = Boolean(editingBanner);
  const isSubmitting = creatingBanner || updatingBanner;

  const [bannerImage, setBannerImage] = useState<PickedImage | null>(null);
  const [bannerImageMobile, setBannerImageMobile] =
    useState<PickedImage | null>(null);
  const [title, setTitle] = useState(editingBanner?.title || '');
  const [description, setDescription] = useState(
    editingBanner?.description || '',
  );
  const [redirectUrl, setRedirectUrl] = useState(
    editingBanner?.redirectUrl || '',
  );
  const [displayOrder, setDisplayOrder] = useState(
    editingBanner?.displayOrder !== undefined
      ? String(editingBanner.displayOrder)
      : '1',
  );
  const [status, setStatus] = useState<ResidentBannerStatus>(
    editingBanner?.status || 'active',
  );
  const [startDate, setStartDate] = useState<Date>(() =>
    editingBanner?.startDate && moment(editingBanner.startDate).isValid()
      ? moment(editingBanner.startDate).toDate()
      : new Date(),
  );
  const [endDate, setEndDate] = useState<Date>(() =>
    editingBanner?.endDate && moment(editingBanner.endDate).isValid()
      ? moment(editingBanner.endDate).toDate()
      : moment().add(15, 'days').toDate(),
  );

  useEffect(() => {
    if (editingBanner?.id) {
      dispatch(
        fetchResidentBannerById({
          societyId,
          bannerId: editingBanner.id,
        }),
      );
    }
    return () => {
      dispatch(clearSelectedBanner());
    };
  }, [dispatch, societyId, editingBanner?.id]);

  useEffect(() => {
    if (
      selectedBanner &&
      editingBanner &&
      String(selectedBanner.id) === String(editingBanner.id)
    ) {
      setTitle(selectedBanner.title || '');
      setDescription(selectedBanner.description || '');
      setRedirectUrl(selectedBanner.redirectUrl || '');
      setDisplayOrder(String(selectedBanner.displayOrder ?? 1));
      setStatus(selectedBanner.status || 'active');
      if (selectedBanner.startDate && moment(selectedBanner.startDate).isValid()) {
        setStartDate(moment(selectedBanner.startDate).toDate());
      }
      if (selectedBanner.endDate && moment(selectedBanner.endDate).isValid()) {
        setEndDate(moment(selectedBanner.endDate).toDate());
      }
    }
  }, [selectedBanner, editingBanner]);

  const [isPickerVisible, setIsPickerVisible] = useState(false);
  const [pickerTitle, setPickerTitle] = useState('Upload Desktop Banner');
  const activePickerTargetRef = useRef<'desktop' | 'mobile'>('desktop');

  const [activeDateTarget, setActiveDateTarget] = useState<
    'start' | 'end' | null
  >(null);

  const openImagePicker = (target: 'desktop' | 'mobile') => {
    activePickerTargetRef.current = target;
    setPickerTitle(
      target === 'mobile' ? 'Upload Mobile Banner' : 'Upload Desktop Banner',
    );
    setIsPickerVisible(true);
  };

  const handleDateChange = (
    event: DateTimePickerEvent,
    selectedDate?: Date,
  ) => {
    const target = activeDateTarget;
    if (Platform.OS === 'android') {
      setActiveDateTarget(null);
    }
    if (event.type === 'set' && selectedDate && target) {
      if (target === 'start') {
        setStartDate(selectedDate);
        if (moment(selectedDate).isAfter(endDate, 'day')) {
          setEndDate(selectedDate);
        }
      } else {
        setEndDate(selectedDate);
      }
    }
  };

  const handleSaveBanner = async () => {
    if (isSubmitting) {
      return;
    }
    const hasDesktopPreview = Boolean(
      bannerImage?.uri || editingBanner?.bannerImage,
    );
    const hasMobilePreview = Boolean(
      bannerImageMobile?.uri || editingBanner?.bannerImageMobile,
    );
    if (!hasDesktopPreview && !hasMobilePreview) {
      Alert.alert(
        'Missing banner image',
        'Please upload at least a desktop or mobile banner image.',
      );
      return;
    }
    if (!title.trim()) {
      Alert.alert('Missing title', 'Please enter a banner title.');
      return;
    }
    if (!description.trim()) {
      Alert.alert('Missing description', 'Please enter a banner description.');
      return;
    }

    const parsedOrder = parseInt(displayOrder, 10);
    const commonPayload = {
      societyId,
      title: title.trim(),
      description: description.trim(),
      bannerImage,
      bannerImageMobile,
      redirectUrl: redirectUrl.trim(),
      displayOrder: Number.isNaN(parsedOrder) ? 1 : parsedOrder,
      status,
      startDate: moment(startDate).format('YYYY-MM-DD'),
      endDate: moment(endDate).format('YYYY-MM-DD'),
    };

    try {
      if (isEditMode && editingBanner) {
        const updated = await dispatch(
          updateResidentBanner({
            ...commonPayload,
            bannerId: editingBanner.id,
          }),
        ).unwrap();

        route.params?.onAddBanner?.(updated);
        showToast({
          type: 'success',
          title: 'Success',
          message: 'Resident banner updated successfully',
        });
      } else {
        const created = await dispatch(
          createResidentBanner(commonPayload),
        ).unwrap();

        route.params?.onAddBanner?.(created);
        showToast({
          type: 'success',
          title: 'Success',
          message: 'Resident banner added successfully',
        });
      }
      navigation.goBack();
    } catch (error: any) {
      Alert.alert(
        isEditMode ? 'Failed to update banner' : 'Failed to add banner',
        typeof error === 'string'
          ? error
          : error?.message || 'Something went wrong. Please try again.',
      );
    }
  };

  const activeBannerSource =
    selectedBanner &&
    editingBanner &&
    String(selectedBanner.id) === String(editingBanner.id)
      ? selectedBanner
      : editingBanner;

  const desktopPreviewUri =
    bannerImage?.uri || activeBannerSource?.bannerImage;
  const mobilePreviewUri =
    bannerImageMobile?.uri || activeBannerSource?.bannerImageMobile;

  const activeDateValue =
    activeDateTarget === 'end' ? endDate : startDate;

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.headerWrapper}>
        <NoticeHeader
          title={isEditMode ? 'Edit Banner' : 'Upload Banner'}
          onBackPress={() => navigation.goBack()}
        />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {detailLoading && isEditMode ? (
          <ActivityIndicator
            size="small"
            color={COLORS.greenPrimary}
            style={styles.detailLoader}
          />
        ) : null}
        {/* Desktop Banner Image */}
        <Text style={styles.sectionLabel}>BANNER IMAGE (DESKTOP)</Text>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => openImagePicker('desktop')}
          style={styles.uploadBox}
        >
          {desktopPreviewUri ? (
            <View style={styles.previewWrapper}>
              <Image
                source={{ uri: desktopPreviewUri }}
                style={styles.previewImage}
                resizeMode="cover"
              />
              <View style={styles.changeBadge}>
                <VectorIcon
                  type="Feather"
                  name="edit-2"
                  size={wp(3.5)}
                  color={COLORS.white}
                />
                <Text style={styles.changeBadgeText}>Change</Text>
              </View>
            </View>
          ) : (
            <View style={styles.uploadPlaceholder}>
              <View style={styles.uploadIconCircle}>
                <VectorIcon
                  type="Feather"
                  name="monitor"
                  size={wp(5.5)}
                  color={COLORS.greenPrimary}
                />
              </View>
              <Text style={styles.uploadTitle}>Upload desktop banner</Text>
              <Text style={styles.uploadSubtitle}>
                Recommended: 1200 × 600 px (PNG, JPG)
              </Text>
            </View>
          )}
        </TouchableOpacity>

        {/* Mobile Banner Image */}
        <Text style={styles.sectionLabel}>BANNER IMAGE (MOBILE)</Text>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => openImagePicker('mobile')}
          style={styles.uploadBox}
        >
          {mobilePreviewUri ? (
            <View style={styles.previewWrapper}>
              <Image
                source={{ uri: mobilePreviewUri }}
                style={styles.previewImage}
                resizeMode="cover"
              />
              <View style={styles.changeBadge}>
                <VectorIcon
                  type="Feather"
                  name="edit-2"
                  size={wp(3.5)}
                  color={COLORS.white}
                />
                <Text style={styles.changeBadgeText}>Change</Text>
              </View>
            </View>
          ) : (
            <View style={styles.uploadPlaceholder}>
              <View style={styles.uploadIconCircle}>
                <VectorIcon
                  type="Feather"
                  name="smartphone"
                  size={wp(5.5)}
                  color={COLORS.greenPrimary}
                />
              </View>
              <Text style={styles.uploadTitle}>Upload mobile banner</Text>
              <Text style={styles.uploadSubtitle}>
                Recommended: 800 × 450 px (PNG, JPG)
              </Text>
            </View>
          )}
        </TouchableOpacity>

        <InputBox
          label="Title"
          required
          value={title}
          onChangeText={setTitle}
          placeholder="Diwali Celebration"
          containerStyle={styles.fieldSpacing}
        />

        <InputBox
          label="Description"
          required
          value={description}
          onChangeText={setDescription}
          placeholder="Join us for the society Diwali celebration"
          multiline
          numberOfLines={3}
          containerStyle={styles.fieldSpacing}
          inputStyle={styles.multilineInput}
        />

        <InputBox
          label="Redirect URL"
          value={redirectUrl}
          onChangeText={setRedirectUrl}
          placeholder="https://example.com/events"
          keyboardType="url"
          autoCapitalize="none"
          containerStyle={styles.fieldSpacing}
        />

        <View style={styles.rowFields}>
          <InputBox
            label="Display Order"
            value={displayOrder}
            onChangeText={setDisplayOrder}
            placeholder="1"
            keyboardType="number-pad"
            containerStyle={styles.halfField}
          />

          <View style={styles.halfField}>
            <Text style={styles.statusLabel}>Status</Text>
            <View style={styles.statusRow}>
              {STATUS_OPTIONS.map(option => {
                const isSelected = status === option;
                return (
                  <TouchableOpacity
                    key={option}
                    activeOpacity={0.75}
                    onPress={() => setStatus(option)}
                    style={[
                      styles.statusChip,
                      isSelected
                        ? styles.statusChipActive
                        : styles.statusChipInactive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusChipText,
                        isSelected
                          ? styles.statusChipTextActive
                          : styles.statusChipTextInactive,
                      ]}
                    >
                      {option === 'active' ? 'Active' : 'Inactive'}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </View>

        {/* Start Date & End Date using DateTimePicker */}
        <View style={styles.rowFields}>
          <View style={styles.halfField}>
            <Text style={styles.dateLabel}>Start Date</Text>
            <TouchableOpacity
              activeOpacity={0.75}
              onPress={() => setActiveDateTarget('start')}
              style={styles.dateBox}
            >
              <Text style={styles.dateText}>
                {moment(startDate).format('YYYY-MM-DD')}
              </Text>
              <VectorIcon
                type="Feather"
                name="calendar"
                size={wp(4.2)}
                color={COLORS.textSecondary}
              />
            </TouchableOpacity>
          </View>

          <View style={styles.halfField}>
            <Text style={styles.dateLabel}>End Date</Text>
            <TouchableOpacity
              activeOpacity={0.75}
              onPress={() => setActiveDateTarget('end')}
              style={styles.dateBox}
            >
              <Text style={styles.dateText}>
                {moment(endDate).format('YYYY-MM-DD')}
              </Text>
              <VectorIcon
                type="Feather"
                name="calendar"
                size={wp(4.2)}
                color={COLORS.textSecondary}
              />
            </TouchableOpacity>
          </View>
        </View>

        <SubmitButton
          title={isEditMode ? 'Update Banner' : 'Save Banner'}
          loading={isSubmitting}
          disabled={isSubmitting}
          onPress={handleSaveBanner}
          containerStyle={styles.submitContainer}
          buttonStyle={styles.submitBtn}
        />
      </ScrollView>

      <ImagePickerModal
        visible={isPickerVisible}
        onClose={() => setIsPickerVisible(false)}
        title={pickerTitle}
        hasImage={
          activePickerTargetRef.current === 'mobile'
            ? Boolean(bannerImageMobile?.uri)
            : Boolean(bannerImage?.uri)
        }
        onRemoveImage={() => {
          if (activePickerTargetRef.current === 'mobile') {
            setBannerImageMobile(null);
          } else {
            setBannerImage(null);
          }
        }}
        onImagePicked={img => {
          if (activePickerTargetRef.current === 'mobile') {
            setBannerImageMobile(img);
          } else {
            setBannerImage(img);
          }
        }}
      />

      {/* iOS Date Picker Modal */}
      <Modal
        visible={activeDateTarget !== null && Platform.OS === 'ios'}
        transparent
        animationType="fade"
        onRequestClose={() => setActiveDateTarget(null)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setActiveDateTarget(null)}
        >
          <Pressable style={styles.iosPickerCard} onPress={() => {}}>
            <View style={styles.iosPickerHeader}>
              <Text style={styles.iosPickerTitle}>
                {activeDateTarget === 'end'
                  ? 'Select End Date'
                  : 'Select Start Date'}
              </Text>
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => setActiveDateTarget(null)}
              >
                <Text style={styles.iosPickerDone}>Done</Text>
              </TouchableOpacity>
            </View>
            <DateTimePicker
              value={activeDateValue}
              mode="date"
              display="spinner"
              minimumDate={activeDateTarget === 'end' ? startDate : undefined}
              onChange={handleDateChange}
            />
          </Pressable>
        </Pressable>
      </Modal>

      {/* Android Date Picker */}
      {activeDateTarget !== null && Platform.OS === 'android' && (
        <DateTimePicker
          value={activeDateValue}
          mode="date"
          minimumDate={activeDateTarget === 'end' ? startDate : undefined}
          onChange={handleDateChange}
        />
      )}
    </KeyboardAvoidingView>
  );
};

export default AddPromotionBannerScreen;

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
    paddingTop: hp(1.5),
    paddingBottom: hp(5),
  },
  detailLoader: {
    marginBottom: hp(1),
  },
  sectionLabel: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.minTiny,
    color: COLORS.textSecondary,
    letterSpacing: 0.6,
    marginBottom: hp(1),
  },
  uploadBox: {
    width: '100%',
    height: hp(17),
    borderRadius: wp(3.5),
    borderWidth: 1.2,
    borderStyle: 'dashed',
    borderColor: COLORS.cardBorder,
    backgroundColor: COLORS.lightGrey,
    overflow: 'hidden',
    marginBottom: hp(2),
  },
  uploadPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: wp(6),
  },
  uploadIconCircle: {
    width: wp(11),
    height: wp(11),
    borderRadius: wp(5.5),
    backgroundColor: COLORS.approvalChipActiveBg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: hp(1),
  },
  uploadTitle: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
  },
  uploadSubtitle: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.textSecondary,
    marginTop: hp(0.3),
    textAlign: 'center',
  },
  previewWrapper: {
    width: '100%',
    height: '100%',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  changeBadge: {
    position: 'absolute',
    top: wp(2.5),
    right: wp(2.5),
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(1.5),
    backgroundColor: 'rgba(15, 15, 17, 0.72)',
    paddingHorizontal: wp(3),
    paddingVertical: hp(0.6),
    borderRadius: wp(4),
  },
  changeBadgeText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.white,
  },
  fieldSpacing: {
    marginBottom: hp(1.8),
  },
  multilineInput: {
    minHeight: hp(8),
    textAlignVertical: 'top',
  },
  rowFields: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: wp(3),
    marginBottom: hp(1.8),
  },
  halfField: {
    flex: 1,
  },
  statusLabel: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.vtiny + 1,
    color: COLORS.textSecondary,
    marginBottom: hp(0.8),
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(2),
    height: hp(5.6),
  },
  statusChip: {
    flex: 1,
    height: hp(4.8),
    borderRadius: wp(3),
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusChipActive: {
    backgroundColor: COLORS.approvalChipActiveBg,
    borderColor: 'transparent',
  },
  statusChipInactive: {
    backgroundColor: COLORS.white,
    borderColor: COLORS.cardBorder,
  },
  statusChipText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
  },
  statusChipTextActive: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    color: COLORS.approvalChipActiveText,
  },
  statusChipTextInactive: {
    color: COLORS.textSecondary,
  },
  dateLabel: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.vtiny + 1,
    color: COLORS.textSecondary,
    marginBottom: hp(0.7),
  },
  dateBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: COLORS.inputBorder,
    borderRadius: wp(3),
    paddingHorizontal: wp(3.5),
    height: hp(5.8),
    backgroundColor: COLORS.white,
  },
  dateText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
  },
  submitContainer: {
    paddingTop: hp(1),
  },
  submitBtn: {
    borderRadius: wp(3.5),
    backgroundColor: COLORS.darkBtn,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 15, 17, 0.4)',
    justifyContent: 'flex-end',
  },
  iosPickerCard: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: wp(5),
    borderTopRightRadius: wp(5),
    paddingBottom: hp(3),
  },
  iosPickerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: wp(5),
    paddingVertical: hp(1.5),
    borderBottomWidth: 1,
    borderBottomColor: COLORS.cardBorder,
  },
  iosPickerTitle: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
  },
  iosPickerDone: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.greenPrimary,
  },
});
