import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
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
  BroadcastOptionItem,
  BroadcastTypeSelector,
  ConfirmBroadcastModal,
} from '../../components/emergencyBroadcast';
import { SCREENPARAMS } from '../../navigations/types';
import { useAppDispatch, useAppSelector } from '../../stores/hooks';
import {
  selectBroadcastOptionsLoading,
  selectBroadcastRecipients,
  selectBroadcastSendLoading,
  selectBroadcastTypes,
} from './Services/EmergencyBroadcastSelectors';
import {
  fetchBroadcastOptions,
  sendEmergencyBroadcast,
} from './Services/EmergencyBroadcastSlices';
import { showToast } from '../../services/helper';

const CreateEmergencyBroadcastScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<SCREENPARAMS>>();
  const dispatch = useAppDispatch();

  const broadcastTypes = useAppSelector(selectBroadcastTypes);
  const recipients = useAppSelector(selectBroadcastRecipients);
  const optionsLoading = useAppSelector(selectBroadcastOptionsLoading);
  const sendLoading = useAppSelector(selectBroadcastSendLoading);

  const [selectedType, setSelectedType] =
    useState<BroadcastOptionItem | null>(null);
  const [message, setMessage] = useState('');
  const [selectedRecipient, setSelectedRecipient] = useState<string | null>(
    null,
  );
  const [isConfirmVisible, setIsConfirmVisible] = useState(false);

  useEffect(() => {
    dispatch(fetchBroadcastOptions());
  }, [dispatch]);

  useEffect(() => {
    if (!selectedRecipient) {
      if (recipients.length > 0) {
        setSelectedRecipient(recipients[0].key);
      } else {
        setSelectedRecipient('all_residents');
      }
    }
  }, [recipients, selectedRecipient]);

  const recipientDropdownData = useMemo<DropdownItem[]>(
    () =>
      recipients.length > 0
        ? recipients.map(item => ({ id: item.key, name: item.label }))
        : [{ id: 'all_residents', name: 'All residents' }],
    [recipients],
  );

  const handleOpenConfirm = () => {
    if (!selectedType) {
      showToast({
        type: 'error',
        title: 'Please choose a broadcast type.',
      });
      return;
    }
    if (!message.trim()) {
      showToast({
        type: 'error',
        title: 'Please enter the emergency message.',
      });
      return;
    }
    if (!selectedRecipient) {
      showToast({
        type: 'error',
        title: 'Please choose a recipient.',
      });
      return;
    }
    setIsConfirmVisible(true);
  };

  const handleConfirmSend = async () => {
    if (!selectedType || !selectedRecipient) {
      return;
    }

    try {
      const response = await dispatch(
        sendEmergencyBroadcast({
          broadcastType: selectedType.key,
          message: message.trim(),
          recipients: selectedRecipient,
        }),
      ).unwrap();

      setIsConfirmVisible(false);
      Alert.alert(
        'Emergency Broadcast Sent',
        response?.message
          ? `${response.message}. Users will receive the notification.`
          : 'Emergency broadcast sent. Users will receive the notification.',
        [{ text: 'OK', onPress: () => navigation.goBack() }],
      );
    } catch (error: any) {
      setIsConfirmVisible(false);
      showToast({
        type: 'error',
        title:
          typeof error === 'string'
            ? error
            : error?.message || 'Unable to send emergency broadcast.',
      });
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? hp(1) : 0}
    >
      <View style={styles.headerWrapper}>
        <NoticeHeader
          title="Create Broadcast"
          onBackPress={() => navigation.goBack()}
        />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.bannerBlock}>
          <View style={styles.bannerTitleRow}>
            <View style={styles.bannerDot} />
            <Text style={styles.bannerTitle}>Emergency alert</Text>
          </View>
          <Text style={styles.bannerSubtitle}>
            Send urgent alert to all residents of the society.
          </Text>
        </View>

        {optionsLoading ? (
          <View style={styles.loaderContainer}>
            <ActivityIndicator size="small" color={COLORS.darkBtn} />
          </View>
        ) : (
          <>
            <BroadcastTypeSelector
              types={broadcastTypes}
              selectedType={selectedType}
              onSelectType={setSelectedType}
              containerStyle={styles.sectionSpacing}
            />

            <InputBox
              label="Message"
              required
              multiline
              numberOfLines={4}
              value={message}
              onChangeText={setMessage}
              placeholder="Write your notice message here..."
              containerStyle={styles.sectionSpacing}
            />

            <CustomDropdown
              label="Recipient"
              data={recipientDropdownData}
              value={selectedRecipient}
              onChange={val => setSelectedRecipient(val)}
              placeholder="Select recipient"
            />
            <Text style={styles.helperText}>
              This broadcast will alert everyone in the society.
            </Text>
          </>
        )}
      </ScrollView>

      <View style={styles.footer}>
        <SubmitButton
          title="Send to all residents"
          onPress={handleOpenConfirm}
          disabled={optionsLoading || sendLoading}
          containerStyle={styles.sendBtnContainer}
        />
      </View>

      <ConfirmBroadcastModal
        visible={isConfirmVisible}
        loading={sendLoading}
        onSendAlert={handleConfirmSend}
        onCancel={() => setIsConfirmVisible(false)}
      />
    </KeyboardAvoidingView>
  );
};

export default CreateEmergencyBroadcastScreen;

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
    paddingBottom: hp(2),
  },
  bannerBlock: {
    marginBottom: hp(2.4),
  },
  bannerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  bannerDot: {
    width: wp(6.5),
    height: wp(6.5),
    borderRadius: wp(3.25),
    backgroundColor: COLORS.avatarBg,
    marginRight: wp(2.8),
  },
  bannerTitle: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.l2,
    color: COLORS.darkText,
  },
  bannerSubtitle: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
    marginTop: hp(0.8),
  },
  loaderContainer: {
    paddingVertical: hp(5),
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionSpacing: {
    marginBottom: hp(2),
  },
  helperText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.textSecondary,
    marginTop: -hp(0.8),
    marginBottom: hp(2),
  },
  footer: {
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.cardBorder,
    paddingHorizontal: wp(5),
    paddingTop: hp(1.4),
    paddingBottom: Platform.OS === 'ios' ? hp(3) : hp(2),
  },
  sendBtnContainer: {
    paddingTop: 0,
  },
});
