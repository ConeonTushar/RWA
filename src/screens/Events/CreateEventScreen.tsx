import React, { useState } from 'react';
import {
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
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAndroidKeyboardHeight } from '../../hooks';
import DateTimePicker, {
  DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import moment from 'moment';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import InputBox from '../../components/elements/InputBox';
import SubmitButton from '../../components/elements/SubmitButton';
import { EventHeader, EventItemData } from '../../components/events';
import VectorIcon from '../../components/elements/VectorIcon';
import { CREATE_EVENT_SCREEN } from '../../navigations/url';
import { SCREENPARAMS } from '../../navigations/types';
import { useAppDispatch, useAppSelector } from '../../stores/hooks';
import {
  selectCreateEventLoading,
  selectUpdateEventLoading,
} from './Services/EventsSelectors';
import { createEvent, updateEvent } from './Services/EventsSlices';
import { formatEventDateTimeLabel } from './Services/EventsHelpers';
import { showToast } from '../../services/helper';
import ImagePickerModal, { PickedImage } from '../../utils/ImagePickerModal';
import { useS3Upload } from '../../hooks/useS3Upload';

type PickerField = 'eventDate' | 'startTime' | 'endTime';

const parseDateValue = (value?: string): Date | null => {
  if (!value) {
    return null;
  }
  const parsed = moment(value, ['YYYY-MM-DD', moment.ISO_8601], true);
  return parsed.isValid() ? parsed.toDate() : null;
};

const parseTimeValue = (value?: string): Date | null => {
  if (!value) {
    return null;
  }
  const parsed = moment(value, ['hh:mm A', 'h:mm A', 'HH:mm'], true);
  return parsed.isValid() ? parsed.toDate() : null;
};

const CreateEventScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<SCREENPARAMS>>();
  const route = useRoute<RouteProp<SCREENPARAMS, typeof CREATE_EVENT_SCREEN>>();
  const dispatch = useAppDispatch();
  const insets = useSafeAreaInsets();
  const keyboardHeight = useAndroidKeyboardHeight();

  const eventToEdit = route.params?.eventToEdit;
  const isEditMode = Boolean(eventToEdit);

  const createLoading = useAppSelector(selectCreateEventLoading);
  const updateLoading = useAppSelector(selectUpdateEventLoading);
  const { uploadToS3, uploadLoading } = useS3Upload();
  const submitting =
    (isEditMode ? updateLoading : createLoading) || uploadLoading;

  const [eventName, setEventName] = useState(eventToEdit?.name ?? '');
  const [subtitle, setSubtitle] = useState(eventToEdit?.subtitle ?? '');
  const [description, setDescription] = useState(
    eventToEdit?.description ?? '',
  );
  const [eventImage, setEventImage] = useState<PickedImage | null>(null);
  const [existingImageUrl, setExistingImageUrl] = useState<string | null>(
    eventToEdit?.imageUrl ?? null,
  );
  const [imagePickerVisible, setImagePickerVisible] = useState(false);
  const [venue, setVenue] = useState(eventToEdit?.location ?? '');
  const [eventDate, setEventDate] = useState<Date | null>(() =>
    parseDateValue(eventToEdit?.eventDate),
  );
  const [startTime, setStartTime] = useState<Date | null>(() =>
    parseTimeValue(eventToEdit?.startTime),
  );
  const [endTime, setEndTime] = useState<Date | null>(() =>
    parseTimeValue(eventToEdit?.endTime),
  );
  const [maxGuests, setMaxGuests] = useState(
    eventToEdit?.maxGuests ? String(eventToEdit.maxGuests) : '',
  );
  const [feePerPerson, setFeePerPerson] = useState(
    eventToEdit?.feePerPerson ? String(eventToEdit.feePerPerson) : '',
  );
  const [activePicker, setActivePicker] = useState<PickerField | null>(null);

  const handlePickerChange = (
    event: DateTimePickerEvent,
    selectedDate?: Date,
  ) => {
    if (Platform.OS === 'android') {
      const currentField = activePicker;
      setActivePicker(null);
      if (event.type !== 'set' || !selectedDate || !currentField) {
        return;
      }
      if (currentField === 'eventDate') {
        setEventDate(selectedDate);
      } else if (currentField === 'startTime') {
        setStartTime(selectedDate);
      } else if (currentField === 'endTime') {
        setEndTime(selectedDate);
      }
      return;
    }

    if (event.type === 'set' && selectedDate && activePicker) {
      if (activePicker === 'eventDate') {
        setEventDate(selectedDate);
      } else if (activePicker === 'startTime') {
        setStartTime(selectedDate);
      } else if (activePicker === 'endTime') {
        setEndTime(selectedDate);
      }
    }
  };

  const handleIosPickerDone = () => {
    const now = new Date();
    if (activePicker === 'eventDate' && !eventDate) {
      setEventDate(now);
    } else if (activePicker === 'startTime' && !startTime) {
      setStartTime(now);
    } else if (activePicker === 'endTime' && !endTime) {
      setEndTime(now);
    }
    setActivePicker(null);
  };

  const handleSubmit = async () => {
    if (!eventName.trim()) {
      showToast({
        type: 'error',
        title: 'Missing event name',
        message: 'Please enter an event name.',
      });
      return;
    }
    if (!eventDate) {
      showToast({
        type: 'error',
        title: 'Missing event date',
        message: 'Please select an event date.',
      });
      return;
    }
    if (!startTime) {
      showToast({
        type: 'error',
        title: 'Missing start time',
        message: 'Please select a start time.',
      });
      return;
    }
    if (!venue.trim()) {
      showToast({
        type: 'error',
        title: 'Missing venue',
        message: 'Please enter the event venue.',
      });
      return;
    }

    const formattedDate = moment(eventDate).format('YYYY-MM-DD');
    const formattedStartTime = moment(startTime).format('hh:mm A');
    const formattedEndTime = endTime
      ? moment(endTime).format('hh:mm A')
      : undefined;

    const parsedMax = parseInt(maxGuests, 10);
    const parsedFee = parseFloat(feePerPerson);
    const isFree = !Number.isFinite(parsedFee) || parsedFee <= 0;

    let uploadedBannerUrl = existingImageUrl || undefined;
    if (eventImage?.uri) {
      try {
        const s3Url = await uploadToS3({
          image: eventImage.uri,
          type: eventImage.type,
          fileName: eventImage.name,
        });
        if (s3Url) {
          uploadedBannerUrl = s3Url;
        }
      } catch (uploadErr: any) {
        showToast({
          type: 'error',
          title: 'Image upload failed',
          message: uploadErr?.message || 'Failed to upload event image.',
        });
        return;
      }
    }

    if (isEditMode && eventToEdit) {
      try {
        const res = await dispatch(
          updateEvent({
            eventId: eventToEdit.id,
            title: eventName.trim(),
            ...(subtitle.trim() ? { subtitle: subtitle.trim() } : {}),
            ...(description.trim() ? { description: description.trim() } : {}),
            ...(uploadedBannerUrl ? { bannerUrl: uploadedBannerUrl } : {}),
            eventDate: formattedDate,
            startTime: formattedStartTime,
            ...(formattedEndTime ? { endTime: formattedEndTime } : {}),
            venue: venue.trim(),
            isFree,
            price: isFree ? 0 : parsedFee,
            ...(Number.isFinite(parsedMax) && parsedMax > 0
              ? { maxCapacity: parsedMax }
              : {}),
          }),
        ).unwrap();

        showToast({
          type: 'success',
          title: 'Event updated',
          message: res.message || 'Event updated successfully.',
        });
        route.params?.onUpdateEvent?.();
        navigation.goBack();
      } catch (err: any) {
        showToast({
          type: 'error',
          title: 'Failed to update event',
          message: typeof err === 'string' ? err : 'Please try again.',
        });
      }
      return;
    }

    try {
      const result = await dispatch(
        createEvent({
          title: eventName.trim(),
          ...(subtitle.trim() ? { subtitle: subtitle.trim() } : {}),
          ...(description.trim() ? { description: description.trim() } : {}),
          ...(uploadedBannerUrl ? { bannerUrl: uploadedBannerUrl } : {}),
          eventDate: formattedDate,
          startTime: formattedStartTime,
          venue: venue.trim(),
          isFree,
          ...(formattedEndTime ? { endTime: formattedEndTime } : {}),
          ...(Number.isFinite(parsedMax) && parsedMax > 0
            ? { maxCapacity: parsedMax }
            : {}),
          ...(!isFree ? { price: parsedFee } : {}),
        }),
      ).unwrap();

      const newEvent: EventItemData = {
        id: String(result.data.id),
        name: result.data.title || eventName.trim(),
        subtitle: subtitle.trim() || undefined,
        description: description.trim() || undefined,
        imageUrl: uploadedBannerUrl,
        dateTimeLabel: formatEventDateTimeLabel(
          formattedDate,
          formattedStartTime,
          formattedEndTime,
        ),
        eventDate: formattedDate,
        startTime: formattedStartTime,
        endTime: formattedEndTime,
        location: venue.trim(),
        rsvpCount: 0,
        maxGuests:
          Number.isFinite(parsedMax) && parsedMax > 0 ? parsedMax : 100,
        rsvpOpen: true,
        feePerPerson: !isFree ? String(parsedFee) : undefined,
        isFree,
        status: 'upcoming',
        eventStatus: result.data.status,
      };

      showToast({
        type: 'success',
        title: 'Event submitted',
        message: result.message || 'Event submitted for approval.',
      });
      route.params?.onCreateEvent?.(newEvent);
      navigation.goBack();
    } catch (err: any) {
      showToast({
        type: 'error',
        title: 'Failed to create event',
        message: typeof err === 'string' ? err : 'Please try again.',
      });
    }
  };

  const formattedDateDisplay = eventDate
    ? moment(eventDate).format('DD MMM YYYY')
    : '';
  const formattedStartTimeDisplay = startTime
    ? moment(startTime).format('hh:mm A')
    : '';
  const formattedEndTimeDisplay = endTime
    ? moment(endTime).format('hh:mm A')
    : '';

  const pickerValue =
    activePicker === 'eventDate'
      ? eventDate ?? new Date()
      : activePicker === 'startTime'
      ? startTime ?? new Date()
      : endTime ?? new Date();

  const pickerMode = activePicker === 'eventDate' ? 'date' : 'time';

  return (
    <KeyboardAvoidingView
      style={[
        styles.screen,
        Platform.OS === 'android' && keyboardHeight > 0
          ? { paddingBottom: keyboardHeight }
          : null,
      ]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? insets.top : 0}
    >
      <View style={styles.headerWrapper}>
        <EventHeader
          title={isEditMode ? 'Edit Event' : 'Create Event'}
          onBackPress={() => navigation.goBack()}
        />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <InputBox
          label="Event name"
          required
          value={eventName}
          maxLength={50}
          onChangeText={setEventName}
          placeholder="Enter event name"
          containerStyle={styles.fieldSpacing}
        />

        <InputBox
          label="Subtitle (optional)"
          value={subtitle}
          maxLength={100}
          onChangeText={setSubtitle}
          placeholder="Enter short subtitle"
          containerStyle={styles.fieldSpacing}
        />

        <InputBox
          label="Venue"
          required
          maxLength={100}
          value={venue}
          onChangeText={setVenue}
          placeholder="e.g. Central Park, Clubhouse Area"
          containerStyle={styles.fieldSpacing}
        />

        <InputBox
          label="Description (optional)"
          value={description}
          maxLength={150}
          onChangeText={setDescription}
          placeholder="Add event details"
          multiline
          containerStyle={styles.fieldSpacing}
        />

        <View style={styles.fieldSpacing}>
          <Text style={styles.fieldLabel}>Event Image (optional)</Text>
          {eventImage?.uri || existingImageUrl ? (
            <View style={styles.imagePreviewContainer}>
              <Image
                source={{ uri: eventImage?.uri || existingImageUrl || '' }}
                style={styles.imagePreview}
                resizeMode="cover"
              />
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => setImagePickerVisible(true)}
                style={styles.changeImageButton}
              >
                <VectorIcon
                  type="Feather"
                  name="edit-2"
                  size={wp(4)}
                  color={COLORS.white}
                />
                <Text style={styles.changeImageText}>Change</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity
              activeOpacity={0.75}
              onPress={() => setImagePickerVisible(true)}
              style={styles.imageUploadBox}
            >
              <VectorIcon
                type="Feather"
                name="image"
                size={wp(6)}
                color={COLORS.primary}
              />
              <Text style={styles.imageUploadTitle}>Upload event image</Text>
              <Text style={styles.imageUploadSubtitle}>
                Tap to take a photo or choose from gallery
              </Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.fieldSpacing}>
          <Text style={styles.fieldLabel}>
            Event Date <Text style={styles.requiredAsterisk}>*</Text>
          </Text>
          <TouchableOpacity
            activeOpacity={0.75}
            onPress={() => setActivePicker('eventDate')}
            style={styles.pickerButton}
          >
            <Text
              style={[
                styles.pickerValueText,
                !formattedDateDisplay && styles.pickerPlaceholder,
              ]}
            >
              {formattedDateDisplay || 'Select event date'}
            </Text>
            <VectorIcon
              type="Feather"
              name="calendar"
              size={wp(4.8)}
              color={COLORS.darkText}
            />
          </TouchableOpacity>
        </View>

        <View style={styles.fieldSpacing}>
          <Text style={styles.fieldLabel}>
            Start Time <Text style={styles.requiredAsterisk}>*</Text>
          </Text>
          <TouchableOpacity
            activeOpacity={0.75}
            onPress={() => setActivePicker('startTime')}
            style={styles.pickerButton}
          >
            <Text
              style={[
                styles.pickerValueText,
                !formattedStartTimeDisplay && styles.pickerPlaceholder,
              ]}
            >
              {formattedStartTimeDisplay || 'Select start time'}
            </Text>
            <VectorIcon
              type="Feather"
              name="clock"
              size={wp(4.8)}
              color={COLORS.darkText}
            />
          </TouchableOpacity>
        </View>

        <View style={styles.fieldSpacing}>
          <Text style={styles.fieldLabel}>End Time (optional)</Text>
          <TouchableOpacity
            activeOpacity={0.75}
            onPress={() => setActivePicker('endTime')}
            style={styles.pickerButton}
          >
            <Text
              style={[
                styles.pickerValueText,
                !formattedEndTimeDisplay && styles.pickerPlaceholder,
              ]}
            >
              {formattedEndTimeDisplay || 'Select end time'}
            </Text>
            <VectorIcon
              type="Feather"
              name="clock"
              size={wp(4.8)}
              color={COLORS.darkText}
            />
          </TouchableOpacity>
        </View>

        <Text style={styles.helperCaption}>
          Allow residents to register their attendance.
        </Text>

        <InputBox
          label="Maximum capacity"
          value={maxGuests}
          onChangeText={setMaxGuests}
          placeholder="Enter maximum number of guests"
          keyboardType="number-pad"
          containerStyle={styles.fieldSpacing}
        />

        <InputBox
          label="Fee per person (optional)"
          value={feePerPerson}
          onChangeText={setFeePerPerson}
          placeholder="₹ Enter amount (leave blank if free)"
          keyboardType="numeric"
          containerStyle={styles.fieldSpacing}
        />
      </ScrollView>

      <View
        style={[
          styles.footerContainer,
          { paddingBottom: Math.max(insets.bottom, hp(2)) },
        ]}
      >
        <SubmitButton
          title={isEditMode ? 'Save Changes' : 'Publish'}
          onPress={handleSubmit}
          loading={submitting}
          disabled={submitting}
        />
      </View>

      <Modal
        visible={Boolean(activePicker) && Platform.OS === 'ios'}
        transparent
        animationType="fade"
        onRequestClose={() => setActivePicker(null)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setActivePicker(null)}
        >
          <Pressable style={styles.iosPickerCard} onPress={() => {}}>
            <View style={styles.iosPickerHeader}>
              <Text style={styles.iosPickerTitle}>
                {activePicker === 'eventDate'
                  ? 'Select event date'
                  : activePicker === 'startTime'
                  ? 'Select start time'
                  : 'Select end time'}
              </Text>
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={handleIosPickerDone}
              >
                <Text style={styles.iosPickerDone}>Done</Text>
              </TouchableOpacity>
            </View>
            <DateTimePicker
              value={pickerValue}
              mode={pickerMode}
              display="spinner"
              minimumDate={
                activePicker === 'eventDate' ? new Date() : undefined
              }
              onChange={handlePickerChange}
            />
          </Pressable>
        </Pressable>
      </Modal>

      {Boolean(activePicker) && Platform.OS === 'android' && (
        <DateTimePicker
          value={pickerValue}
          mode={pickerMode}
          minimumDate={activePicker === 'eventDate' ? new Date() : undefined}
          onChange={handlePickerChange}
        />
      )}

      <ImagePickerModal
        visible={imagePickerVisible}
        onClose={() => setImagePickerVisible(false)}
        onImagePicked={image => {
          setEventImage(image);
          setExistingImageUrl(null);
        }}
        onRemoveImage={() => {
          setEventImage(null);
          setExistingImageUrl(null);
        }}
        hasImage={Boolean(eventImage || existingImageUrl)}
        title="Upload Event Image"
      />
    </KeyboardAvoidingView>
  );
};

export default CreateEventScreen;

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
    paddingTop: hp(1),
    paddingBottom: hp(2.5),
  },
  fieldSpacing: {
    marginBottom: hp(2),
  },
  fieldLabel: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.darkText,
    marginBottom: hp(0.8),
  },
  requiredAsterisk: {
    color: COLORS.badgeUrgentText,
  },
  pickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: COLORS.inputBorder,
    borderRadius: wp(2.5),
    paddingHorizontal: wp(3.5),
    height: hp(6),
    backgroundColor: COLORS.white,
  },
  pickerValueText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.darkText,
  },
  pickerPlaceholder: {
    color: COLORS.mutedText,
  },
  helperCaption: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.textSecondary,
    marginTop: hp(0.5),
    marginBottom: hp(1.6),
  },
  footerContainer: {
    paddingHorizontal: wp(5),
    paddingTop: hp(1.4),
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.cardBorder,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  iosPickerCard: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: wp(4),
    borderTopRightRadius: wp(4),
    paddingBottom: hp(2),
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
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
  },
  iosPickerDone: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.primary,
  },
  imageUploadBox: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: COLORS.inputBorder,
    borderRadius: wp(2.5),
    paddingVertical: hp(2.4),
    paddingHorizontal: wp(4),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.white,
  },
  imageUploadTitle: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.darkText,
    marginTop: hp(0.8),
  },
  imageUploadSubtitle: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.textSecondary,
    marginTop: hp(0.3),
  },
  imagePreviewContainer: {
    position: 'relative',
    borderRadius: wp(2.5),
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.inputBorder,
  },
  imagePreview: {
    width: '100%',
    height: hp(20),
  },
  changeImageButton: {
    position: 'absolute',
    right: wp(3),
    bottom: hp(1.2),
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.65)',
    paddingHorizontal: wp(3),
    paddingVertical: hp(0.6),
    borderRadius: wp(2),
    gap: wp(1.5),
  },
  changeImageText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.white,
  },
});
