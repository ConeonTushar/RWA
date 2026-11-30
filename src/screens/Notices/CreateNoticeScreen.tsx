import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { Alert } from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { COLORS } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import InputBox from '../../components/elements/InputBox';
import SubmitButton from '../../components/elements/SubmitButton';
import {
  NoticeAttachment,
  NoticeAttachmentPicker,
  NoticeAudienceOption,
  NoticeAudienceSelector,
  NoticeCategory,
  NoticeCategorySelector,
  NoticeHeader,
  NoticeItemData,
  ScheduleNoticeModal,
} from '../../components/notices';
import { CREATE_NOTICE_SCREEN } from '../../navigations/url';
import { SCREENPARAMS } from '../../navigations/types';

const CATEGORIES: NoticeCategory[] = [
  'General',
  'Maintenance',
  'Event',
  'Meeting',
  'Emergency',
];

const AUDIENCE_OPTIONS: NoticeAudienceOption[] = [
  'All residents',
  'Owners',
  'Tenants',
  'Specific towers',
  'Guards',
  'Vendors',
];

const CreateNoticeScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<SCREENPARAMS>>();
  const route =
    useRoute<RouteProp<SCREENPARAMS, typeof CREATE_NOTICE_SCREEN>>();

  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [selectedCategory, setSelectedCategory] =
    useState<NoticeCategory | null>(null);
  const [selectedAudiences, setSelectedAudiences] = useState<
    NoticeAudienceOption[]
  >(['All residents']);
  const [attachments, setAttachments] = useState<NoticeAttachment[]>([]);
  const [isScheduleModalVisible, setIsScheduleModalVisible] = useState(false);

  const handleToggleAudience = (option: NoticeAudienceOption) => {
    setSelectedAudiences(prev => {
      if (prev.includes(option)) {
        return prev.filter(item => item !== option);
      }
      if (option === 'All residents') {
        return ['All residents'];
      }
      return [...prev.filter(item => item !== 'All residents'), option];
    });
  };

  const handleAddAttachment = () => {
    const nextIndex = attachments.length + 1;
    setAttachments(prev => [
      ...prev,
      {
        id: `att-${Date.now()}-${nextIndex}`,
        name: `Notice_Attachment_${nextIndex}.pdf`,
        sizeLabel: '1.4 MB',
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
  ): NoticeItemData => ({
    id: `notice-${Date.now()}`,
    title: title.trim(),
    message: message.trim(),
    category: selectedCategory ?? 'General',
    audience: selectedAudiences.join(', '),
    dateLabel,
    readsCount: 0,
    status,
    attachments,
  });

  const handlePublishNow = () => {
    if (!validateForm()) {
      return;
    }
    const newNotice = buildNoticePayload('published', 'Just now');
    route.params?.onCreateNotice?.(newNotice);
    Alert.alert('Notice published', 'Your notice has been published.', [
      { text: 'OK', onPress: () => navigation.goBack() },
    ]);
  };

  const handleOpenSchedule = () => {
    if (!validateForm()) {
      return;
    }
    setIsScheduleModalVisible(true);
  };

  const handleConfirmSchedule = (publishDate: string, publishTime: string) => {
    setIsScheduleModalVisible(false);
    const newNotice = buildNoticePayload(
      'scheduled',
      `${publishDate} · ${publishTime}`,
    );
    route.params?.onCreateNotice?.(newNotice);
    Alert.alert(
      'Notice scheduled',
      `Scheduled for ${publishDate} at ${publishTime}.`,
      [{ text: 'OK', onPress: () => navigation.goBack() }],
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.headerWrapper}>
        <NoticeHeader
          title="Create Notice"
          onBackPress={() => navigation.goBack()}
        />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <InputBox
          label="Title"
          required
          value={title}
          onChangeText={setTitle}
          placeholder="For example Water supply cut on Friday"
          containerStyle={styles.fieldSpacing}
        />

        <InputBox
          label="Message"
          required
          multiline
          numberOfLines={4}
          value={message}
          onChangeText={setMessage}
          placeholder="Write your notice message here..."
          containerStyle={styles.fieldSpacing}
        />

        <NoticeCategorySelector
          categories={CATEGORIES}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          containerStyle={styles.sectionSpacing}
        />

        <NoticeAudienceSelector
          options={AUDIENCE_OPTIONS}
          selectedAudiences={selectedAudiences}
          onToggleAudience={handleToggleAudience}
          containerStyle={styles.sectionSpacing}
        />

        <NoticeAttachmentPicker
          attachments={attachments}
          onAddFile={handleAddAttachment}
          onRemoveFile={handleRemoveAttachment}
          containerStyle={styles.sectionSpacing}
        />

        <View style={styles.actionsContainer}>
          <SubmitButton
            title="Publish now"
            onPress={handlePublishNow}
            containerStyle={styles.noTopPadding}
          />
          <SubmitButton
            title="Schedule"
            variant="outline"
            onPress={handleOpenSchedule}
            containerStyle={styles.noTopPadding}
          />
        </View>
      </ScrollView>

      <ScheduleNoticeModal
        visible={isScheduleModalVisible}
        onSchedule={handleConfirmSchedule}
        onCancel={() => setIsScheduleModalVisible(false)}
      />
    </KeyboardAvoidingView>
  );
};

export default CreateNoticeScreen;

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
  fieldSpacing: {
    marginBottom: hp(2),
  },
  sectionSpacing: {
    marginTop: hp(1),
    marginBottom: hp(2.2),
  },
  actionsContainer: {
    marginTop: hp(1.5),
    gap: hp(1.4),
  },
  noTopPadding: {
    paddingTop: 0,
  },
});
