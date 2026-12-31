import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import { showToast } from '../../services/helper';
import ImagePickerModal, { PickedImage } from '../../utils/ImagePickerModal';
import InputBox from '../../components/elements/InputBox';
import SubmitButton from '../../components/elements/SubmitButton';
import {
  NoticeAttachment,
  NoticeAttachmentPicker,
  NoticeAudienceSelector,
  NoticeCategorySelector,
  NoticeFilterOption,
  NoticeHeader,
  NoticeItemData,
  ScheduleNoticeModal,
} from '../../components/notices';
import { CREATE_NOTICE_SCREEN } from '../../navigations/url';
import { SCREENPARAMS } from '../../navigations/types';
import { useAppDispatch, useAppSelector } from '../../stores/hooks';
import {
  selectNoticeAudienceOptions,
  selectNoticeCategories,
  selectNoticeMenuLoading,
  selectNoticePublishOptions,
  selectNoticeSubmitLoading,
} from './Services/NoticesSelectors';
import {
  fetchNoticeMenuData,
  publishNotice,
  scheduleNotice,
  updateNotice,
} from './Services/NoticesSlices';

const CreateNoticeScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<SCREENPARAMS>>();
  const route =
    useRoute<RouteProp<SCREENPARAMS, typeof CREATE_NOTICE_SCREEN>>();
  const dispatch = useAppDispatch();
  const insets = useSafeAreaInsets();

  const categories = useAppSelector(selectNoticeCategories);
  const audienceOptions = useAppSelector(selectNoticeAudienceOptions);
  const publishOptions = useAppSelector(selectNoticePublishOptions);
  const menuLoading = useAppSelector(selectNoticeMenuLoading);
  const submitLoading = useAppSelector(selectNoticeSubmitLoading);

  const editNotice = route.params?.notice;
  const isEditMode = Boolean(editNotice?.id);

  const [title, setTitle] = useState(editNotice?.title ?? '');
  const [message, setMessage] = useState(editNotice?.message ?? '');
  const [selectedCategory, setSelectedCategory] =
    useState<NoticeFilterOption | null>(null);
  const [selectedAudiences, setSelectedAudiences] = useState<
    NoticeFilterOption[]
  >([]);
  const [attachments, setAttachments] = useState<NoticeAttachment[]>(() =>
    (editNotice?.attachments ?? []).map((url, idx) => ({
      id: `existing-att-${idx}`,
      name: url.split('/').pop() || `Attachment_${idx + 1}`,
      sizeLabel: 'Existing',
      uri: url,
    })),
  );
  const [isAttachmentPickerVisible, setIsAttachmentPickerVisible] =
    useState(false);
  const [isScheduleModalVisible, setIsScheduleModalVisible] = useState(false);

  useEffect(() => {
    dispatch(fetchNoticeMenuData());
  }, [dispatch]);

  useEffect(() => {
    if (!editNotice) {
      return;
    }
    if (!selectedCategory && categories.length > 0) {
      const matchedCategory = categories.find(
        item => item.id === editNotice.categoryId,
      );
      if (matchedCategory) {
        setSelectedCategory(matchedCategory);
      }
    }
  }, [editNotice, categories, selectedCategory]);

  useEffect(() => {
    if (!editNotice) {
      return;
    }
    if (selectedAudiences.length === 0 && audienceOptions.length > 0) {
      const audienceSet = new Set(editNotice.audience ?? []);
      const matchedAudiences = audienceOptions.filter(opt =>
        audienceSet.has(opt.value),
      );
      if (matchedAudiences.length > 0) {
        setSelectedAudiences(matchedAudiences);
      }
    }
  }, [editNotice, audienceOptions, selectedAudiences.length]);

  const handleToggleAudience = (option: NoticeFilterOption) => {
    setSelectedAudiences(prev =>
      prev.some(item => item.id === option.id)
        ? prev.filter(item => item.id !== option.id)
        : [...prev, option],
    );
  };

  const handlePickedAttachment = (picked: PickedImage) => {
    const fileName =
      picked.name || `Notice_Attachment_${attachments.length + 1}.jpg`;
    setAttachments([
      {
        id: `att-${Date.now()}`,
        name: fileName,
        sizeLabel: 'Attached',
        uri: picked.uri,
        type: picked.type || 'image/jpeg',
      },
    ]);
  };

  const handleRemoveAttachment = (id: string) => {
    setAttachments(prev => prev.filter(item => item.id !== id));
  };

  const validateForm = (): boolean => {
    if (!title.trim()) {
      Alert.alert('Missing title', 'Please enter a notice title.');
      return false;
    }
    if (!message.trim()) {
      Alert.alert('Missing message', 'Please enter the notice message.');
      return false;
    }
    if (!selectedCategory) {
      Alert.alert('Select category', 'Please choose a notice category.');
      return false;
    }
    if (selectedAudiences.length === 0) {
      Alert.alert('Select audience', 'Please select at least one audience.');
      return false;
    }
    return true;
  };

  const buildNoticePayload = (
    status: 'published' | 'scheduled',
    dateLabel: string,
    noticeId?: number,
  ): NoticeItemData => ({
    id: noticeId ? String(noticeId) : `notice-${Date.now()}`,
    title: title.trim(),
    message: message.trim(),
    category: selectedCategory?.name ?? categories[0]?.name ?? '',
    audience: selectedAudiences.map(item => item.name).join(', '),
    dateLabel,
    readsCount: 0,
    status,
    attachments,
  });

  const getFirstAttachmentPayload = () => {
    const first = attachments[0];
    if (!first?.uri) {
      return null;
    }
    return {
      uri: first.uri,
      name: first.name,
      type: first.type || 'application/octet-stream',
    };
  };

  const handlePublishNow = async () => {
    if (!validateForm() || !selectedCategory) {
      return;
    }

    try {
      const response = await dispatch(
        publishNotice({
          title: title.trim(),
          message: message.trim(),
          categoryId: selectedCategory.id,
          audience: selectedAudiences.map(item => item.value),
          attachment: getFirstAttachmentPayload(),
        }),
      ).unwrap();

      const newNotice = buildNoticePayload(
        'published',
        'Just now',
        response?.data?.noticeId,
      );
      route.params?.onCreateNotice?.(newNotice);
      showToast({
        type: 'success',
        title: 'Notice published',
        message: response?.message || 'Your notice has been published.',
      });
      navigation.goBack();
    } catch (error: any) {
      showToast({
        type: 'error',
        title: 'Publish failed',
        message:
          typeof error === 'string'
            ? error
            : error?.message || 'Unable to publish notice.',
      });
    }
  };

  const handleOpenSchedule = () => {
    if (!validateForm()) {
      return;
    }
    setIsScheduleModalVisible(true);
  };

  const handleConfirmSchedule = async (
    scheduledAt: string,
    displayLabel: string,
  ) => {
    if (!selectedCategory) {
      return;
    }

    try {
      const response = await dispatch(
        scheduleNotice({
          title: title.trim(),
          message: message.trim(),
          categoryId: selectedCategory.id,
          audience: selectedAudiences.map(item => item.value),
          scheduledAt,
          attachment: getFirstAttachmentPayload(),
        }),
      ).unwrap();

      setIsScheduleModalVisible(false);
      const newNotice = buildNoticePayload(
        'scheduled',
        displayLabel,
        response?.data?.noticeId,
      );
      route.params?.onCreateNotice?.(newNotice);
      Alert.alert(
        'Notice scheduled',
        response?.message || `Scheduled for ${displayLabel}.`,
        [{ text: 'OK', onPress: () => navigation.goBack() }],
      );
    } catch (error: any) {
      Alert.alert(
        'Schedule failed',
        typeof error === 'string'
          ? error
          : error?.message || 'Unable to schedule notice.',
      );
    }
  };

  const handleUpdateNotice = async () => {
    if (!editNotice || !validateForm() || !selectedCategory) {
      return;
    }

    const firstAttachment = getFirstAttachmentPayload();
    const localAttachment =
      firstAttachment && !/^https?:\/\//i.test(firstAttachment.uri)
        ? firstAttachment
        : undefined;

    try {
      const response = await dispatch(
        updateNotice({
          id: editNotice.id,
          title: title.trim(),
          message: message.trim(),
          categoryId: selectedCategory.id,
          audience: selectedAudiences.map(item => item.value),
          attachment: localAttachment,
        }),
      ).unwrap();

      if (response?.data) {
        route.params?.onUpdateNotice?.(response.data);
      } else {
        route.params?.onUpdateNotice?.({
          ...editNotice,
          title: title.trim(),
          message: message.trim(),
          categoryId: selectedCategory.id,
          categoryName: selectedCategory.name,
          audience: selectedAudiences.map(item => item.value),
        });
      }

      Alert.alert(
        'Notice updated',
        response?.message || 'Notice updated successfully.',
        [{ text: 'OK', onPress: () => navigation.goBack() }],
      );
    } catch (error: any) {
      Alert.alert(
        'Update failed',
        typeof error === 'string'
          ? error
          : error?.message || 'Unable to update notice.',
      );
    }
  };

  return (
    <View style={styles.screen}>
      <View style={styles.headerWrapper}>
        <NoticeHeader
          title={isEditMode ? 'Edit Notice' : 'Create Notice'}
          onBackPress={() => navigation.goBack()}
        />
      </View>

      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? insets.top : 30}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          automaticallyAdjustKeyboardInsets
        >
          <InputBox
            label="Title"
            required
            maxLength={50}
            value={title}
            onChangeText={setTitle}
            placeholder="For example Water supply cut on Friday"
            containerStyle={styles.fieldSpacing}
          />

          <InputBox
            label="Message"
            required
            multiline
            maxLength={150}
            numberOfLines={4}
            value={message}
            onChangeText={setMessage}
            placeholder="Write your notice message here..."
            containerStyle={styles.fieldSpacing}
          />

          {menuLoading ? (
            <View style={styles.loaderContainer}>
              <ActivityIndicator size="small" color={COLORS.darkBtn} />
            </View>
          ) : (
            <>
              <NoticeCategorySelector
                categories={categories}
                selectedCategory={selectedCategory}
                onSelectCategory={setSelectedCategory}
                containerStyle={styles.sectionSpacing}
              />

              <NoticeAudienceSelector
                options={audienceOptions}
                selectedAudiences={selectedAudiences}
                onToggleAudience={handleToggleAudience}
                containerStyle={styles.sectionSpacing}
              />
            </>
          )}

          <NoticeAttachmentPicker
            attachments={attachments}
            onAddFile={() => setIsAttachmentPickerVisible(true)}
            onRemoveFile={handleRemoveAttachment}
            containerStyle={styles.sectionSpacing}
          />
        </ScrollView>

        <View style={styles.actionsContainer}>
          {isEditMode ? (
            <SubmitButton
              title="Save Changes"
              loading={submitLoading}
              disabled={submitLoading}
              onPress={handleUpdateNotice}
              containerStyle={styles.noTopPadding}
            />
          ) : (
            publishOptions.map(option => {
              const isSchedule = option.value === 'schedule';
              return (
                <SubmitButton
                  key={option.id}
                  title={option.name}
                  variant={isSchedule ? 'outline' : undefined}
                  loading={
                    !isSchedule && submitLoading && !isScheduleModalVisible
                  }
                  disabled={submitLoading}
                  onPress={isSchedule ? handleOpenSchedule : handlePublishNow}
                  containerStyle={styles.noTopPadding}
                />
              );
            })
          )}
        </View>

        <ScheduleNoticeModal
          visible={isScheduleModalVisible}
          loading={submitLoading}
          onSchedule={handleConfirmSchedule}
          onCancel={() => setIsScheduleModalVisible(false)}
        />

        <ImagePickerModal
          visible={isAttachmentPickerVisible}
          onClose={() => setIsAttachmentPickerVisible(false)}
          onImagePicked={handlePickedAttachment}
          title="Add Attachment"
        />
      </KeyboardAvoidingView>
    </View>
  );
};

export default CreateNoticeScreen;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  keyboardView: {
    flex: 1,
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
  fieldSpacing: {
    marginBottom: hp(2),
  },
  sectionSpacing: {
    marginTop: hp(1),
    marginBottom: hp(2.2),
  },
  loaderContainer: {
    paddingVertical: hp(3),
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionsContainer: {
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.cardBorder,
    paddingHorizontal: wp(5),
    paddingTop: hp(1.4),
    paddingBottom: Platform.OS === 'ios' ? hp(3) : hp(2),
    gap: hp(1.2),
  },
  noTopPadding: {
    paddingTop: 0,
  },
});
