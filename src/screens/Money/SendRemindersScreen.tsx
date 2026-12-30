import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  AudienceOption,
  ConfirmRemindersModal,
  MoneyDetailHeader,
  ReminderAudienceSelector,
  ReminderChannelOption,
  ReminderChannelsCard,
  ReminderMessagePreview,
  ReminderScheduleOption,
  ReminderTemplateCard,
  ReminderTemplateOption,
} from '../../components/money';
import { SubmitButton } from '../../components/elements';
import { SCREENPARAMS } from '../../navigations/types';
import { SEND_REMINDERS_SCREEN } from '../../navigations/url';
import { COLORS } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import { useAppDispatch, useAppSelector } from '../../stores/hooks';
import { showToast } from '../../services/helper';
import { fetchReminderOptions, sendReminders } from './Services/MoneySlices';
import {
  selectReminderOptions,
  selectSendingReminders,
} from './Services/MoneySelectors';

const TEMPLATES: ReminderTemplateOption[] = [
  {
    id: 'friendly_reminder',
    label: 'Friendly reminder',
    previewBody:
      'Dear Resident,\n\nThis is a friendly reminder that your society maintenance dues are pending. Kindly clear the outstanding amount at your earliest convenience.\n\nThank you, Society Management',
  },
  {
    id: 'overdue_reminder',
    label: 'Overdue reminder',
    previewBody:
      'Dear Resident,\n\nYour society maintenance dues are now overdue. Please clear the pending balance promptly to avoid late fee charges.\n\nThank you, Society Management',
  },
  {
    id: 'final_notice',
    label: 'Final notice',
    previewBody:
      'Dear Resident,\n\nThis is a final notice regarding your pending society maintenance dues. Kindly settle the outstanding amount immediately.\n\nThank you, Society Management',
  },
];

const INITIAL_CHANNELS: ReminderChannelOption[] = [
  { id: 'push', label: 'Notify the resident', enabled: true },
  { id: 'sms', label: 'SMS', enabled: false },
  { id: 'whatsapp', label: 'WhatsApp', enabled: false },
];

const CHANNEL_DISPLAY_NAMES: Record<ReminderChannelOption['id'], string> = {
  push: 'Push',
  sms: 'SMS',
  whatsapp: 'WhatsApp',
};

const SendRemindersScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<SCREENPARAMS>>();
  const route =
    useRoute<RouteProp<SCREENPARAMS, typeof SEND_REMINDERS_SCREEN>>();

  const dispatch = useAppDispatch();
  const reminderOptions = useAppSelector(selectReminderOptions);
  const sendingReminders = useAppSelector(selectSendingReminders);

  const flatIds = route.params?.flatIds ?? [];
  const selectedCount = route.params?.selectedCount ?? flatIds.length;
  const apiOverdueCount = useMemo(() => {
    if (typeof reminderOptions?.overdueFlatsCount === 'number') {
      return reminderOptions.overdueFlatsCount;
    }
    const overdueAudience = reminderOptions?.audienceOptions?.find(
      opt =>
        opt.id === 'all_overdue_flats' ||
        opt.value === 'all_overdue_flats' ||
        opt.key === 'all_overdue_flats',
    );
    return (
      overdueAudience?.overdueFlatsCount ??
      overdueAudience?.count ??
      route.params?.overdueCount ??
      0
    );
  }, [reminderOptions, route.params?.overdueCount]);

  const [audience, setAudience] = useState<AudienceOption['id']>('all_overdue');
  const [templateId, setTemplateId] = useState<string>('friendly_reminder');
  const [channels, setChannels] =
    useState<ReminderChannelOption[]>(INITIAL_CHANNELS);
  const [schedule, setSchedule] = useState<ReminderScheduleOption>('now');
  const [confirmVisible, setConfirmVisible] = useState(false);

  useEffect(() => {
    dispatch(fetchReminderOptions());
  }, [dispatch]);

  const templates: ReminderTemplateOption[] = useMemo(() => {
    const apiTemplates = reminderOptions?.templates;
    if (!Array.isArray(apiTemplates) || apiTemplates.length === 0) {
      return TEMPLATES;
    }
    const mapped = apiTemplates
      .map(item => {
        const id = item.id ?? item.key ?? item.value ?? '';
        if (!id) {
          return null;
        }
        return {
          id,
          label: item.label ?? item.title ?? item.name ?? id,
          previewBody: item.previewBody ?? item.message ?? item.body ?? '',
        };
      })
      .filter((t): t is ReminderTemplateOption => Boolean(t));
    return mapped.length > 0 ? mapped : TEMPLATES;
  }, [reminderOptions?.templates]);

  useEffect(() => {
    if (!templates.some(t => t.id === templateId) && templates[0]) {
      setTemplateId(templates[0].id);
    }
  }, [templates, templateId]);

  useEffect(() => {
    const apiChannels = reminderOptions?.channels;
    if (!apiChannels) {
      return;
    }
    if (Array.isArray(apiChannels)) {
      setChannels(prev =>
        prev.map(ch => {
          const matched = apiChannels.find(
            item => (item.id ?? item.key) === ch.id,
          );
          if (!matched) {
            return ch;
          }
          return {
            ...ch,
            label: matched.label ?? matched.name ?? ch.label,
            enabled: matched.enabled ?? matched.defaultEnabled ?? ch.enabled,
          };
        }),
      );
    } else if (typeof apiChannels === 'object') {
      setChannels(prev =>
        prev.map(ch => ({
          ...ch,
          enabled:
            typeof apiChannels[ch.id] === 'boolean'
              ? apiChannels[ch.id]
              : ch.enabled,
        })),
      );
    }
  }, [reminderOptions?.channels]);

  const audienceOptions: AudienceOption[] = useMemo(
    () => [
      {
        id: 'all_overdue',
        title: 'All overdue flats',
        subtitle: 'Send to every flat with overdue dues',
        linkText: `${apiOverdueCount} overdue flats`,
      },
    ],
    [apiOverdueCount],
  );

  const activeTemplate = useMemo(
    () => templates.find(t => t.id === templateId) || templates[0],
    [templates, templateId],
  );

  const insets = useSafeAreaInsets();
  const [messageText, setMessageText] = useState(TEMPLATES[0].previewBody);
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  useEffect(() => {
    setMessageText(activeTemplate.previewBody);
  }, [activeTemplate.previewBody]);

  useEffect(() => {
    if (Platform.OS !== 'android') {
      return;
    }
    const showSub = Keyboard.addListener('keyboardDidShow', e => {
      setKeyboardHeight(e.endCoordinates?.height ?? 0);
    });
    const hideSub = Keyboard.addListener('keyboardDidHide', () => {
      setKeyboardHeight(0);
    });
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const enabledChannels = useMemo(
    () => channels.filter(c => c.enabled),
    [channels],
  );

  const handleToggleChannel = (id: ReminderChannelOption['id']) => {
    setChannels(prev =>
      prev.map(item =>
        item.id === id ? { ...item, enabled: !item.enabled } : item,
      ),
    );
  };

  const handleOpenConfirm = () => {
    if (!messageText.trim()) {
      Alert.alert('Enter message', 'Please enter a reminder message.');
      return;
    }
    if (enabledChannels.length === 0) {
      Alert.alert('Select a channel', 'Enable at least one delivery channel.');
      return;
    }
    setConfirmVisible(true);
  };

  const handleConfirmSend = async () => {
    setConfirmVisible(false);
    const apiAudience =
      audience === 'selected_flats' ? 'selected_flats' : 'all_overdue_flats';
    const channelsPayload = {
      push: Boolean(channels.find(c => c.id === 'push')?.enabled),
      sms: Boolean(channels.find(c => c.id === 'sms')?.enabled),
      whatsapp: Boolean(channels.find(c => c.id === 'whatsapp')?.enabled),
    };

    try {
      const result = await dispatch(
        sendReminders({
          audience: apiAudience,
          ...(apiAudience === 'selected_flats' && flatIds.length > 0
            ? { flat_ids: flatIds }
            : {}),
          template: activeTemplate.id,
          message: messageText.trim(),
          channels: channelsPayload,
          schedule_type: schedule,
        }),
      ).unwrap();

      showToast({
        type: 'success',
        title: result?.message || 'Payment reminders sent successfully',
      });
      navigation.goBack();
    } catch (err: any) {
      const errorMessage =
        typeof err === 'string'
          ? err
          : 'Failed to send reminders. Please try again.';
      showToast({
        type: 'error',
        title: errorMessage,
      });
    }
  };

  const targetCount =
    audience === 'selected_flats' ? selectedCount : apiOverdueCount;
  const recipientsLabel =
    audience === 'selected_flats' ? 'Selected flats' : 'All overdue flats';
  const channelsLabel =
    enabledChannels.map(c => CHANNEL_DISPLAY_NAMES[c.id]).join(', ') || 'None';

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.headerWrapper}>
        <MoneyDetailHeader
          title="Send reminders"
          onBackPress={() => navigation.goBack()}
        />
      </View>

      <KeyboardAvoidingView
        style={[
          styles.flex,
          Platform.OS === 'android' && keyboardHeight > 0
            ? { paddingBottom: keyboardHeight }
            : null,
        ]}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? insets.top : 0}
      >
        <ScrollView
          style={styles.flex}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          automaticallyAdjustKeyboardInsets
          contentContainerStyle={styles.scrollContent}
        >
          <ReminderAudienceSelector
            options={audienceOptions}
            selectedId={audience}
            onSelect={setAudience}
          />

          <ReminderTemplateCard
            templates={templates}
            selectedId={templateId}
            onSelect={setTemplateId}
            containerStyle={styles.sectionSpacing}
          />

          <ReminderMessagePreview
            message={messageText}
            onChangeMessage={setMessageText}
            containerStyle={styles.sectionSpacing}
          />

          <ReminderChannelsCard
            channels={channels}
            onToggleChannel={handleToggleChannel}
            containerStyle={styles.sectionSpacing}
          />
        </ScrollView>

        <View style={styles.footerContainer}>
          <SubmitButton
            title="Send reminders"
            loading={sendingReminders}
            onPress={handleOpenConfirm}
            containerStyle={styles.submitSpacing}
          />
        </View>
      </KeyboardAvoidingView>

      <ConfirmRemindersModal
        visible={confirmVisible}
        flatCountText={`${targetCount} ${targetCount === 1 ? 'flat' : 'flats'}`}
        recipientsLabel={recipientsLabel}
        channelsLabel={channelsLabel}
        onConfirm={handleConfirmSend}
        onCancel={() => setConfirmVisible(false)}
      />
    </SafeAreaView>
  );
};

export default SendRemindersScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  flex: {
    flex: 1,
  },
  headerWrapper: {
    paddingHorizontal: wp(5),
  },
  scrollContent: {
    paddingHorizontal: wp(5),
    paddingTop: hp(1),
    paddingBottom: hp(3),
  },
  sectionSpacing: {
    marginTop: hp(2.4),
  },
  footerContainer: {
    paddingHorizontal: wp(5),
    paddingTop: hp(1.2),
    paddingBottom: hp(2.5),
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.cardBorder,
  },
  submitSpacing: {
    paddingTop: 0,
  },
});
