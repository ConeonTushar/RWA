import React, { useState } from 'react';
import {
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
  BroadcastRecipient,
  BroadcastType,
  BroadcastTypeSelector,
  ConfirmBroadcastModal,
} from '../../components/emergencyBroadcast';
import { SCREENPARAMS } from '../../navigations/types';

const BROADCAST_TYPES: BroadcastType[] = [
  'Water cut',
  'Power cut',
  'Fire',
  'Security alert',
  'Lift',
  'Other',
];

const RECIPIENT_OPTIONS: DropdownItem[] = [
  { id: 'All residents', name: 'All residents' },
  { id: 'Owners only', name: 'Owners only' },
  { id: 'Tenants only', name: 'Tenants only' },
  { id: 'Security & Guards', name: 'Security & Guards' },
];

const EmergencyBroadcastScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<SCREENPARAMS>>();

  const [selectedType, setSelectedType] = useState<BroadcastType | null>(null);
  const [message, setMessage] = useState('');
  const [selectedRecipient, setSelectedRecipient] =
    useState<BroadcastRecipient>('All residents');
  const [isConfirmVisible, setIsConfirmVisible] = useState(false);

  const handleOpenConfirm = () => {
    if (!selectedType) {
      Alert.alert('Select type', 'Please choose a broadcast type.');
      return;
    }
    if (!message.trim()) {
      Alert.alert('Missing message', 'Please enter the emergency message.');
      return;
    }
    setIsConfirmVisible(true);
  };

  const handleConfirmSend = () => {
    setIsConfirmVisible(false);
    Alert.alert(
      'Emergency alert sent',
      `${selectedType} alert has been sent to ${selectedRecipient.toLowerCase()}.`,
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
          title="Emergency Broadcast"
          onBackPress={() => navigation.goBack()}
        />
      </View>

      <ScrollView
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

        <BroadcastTypeSelector
          types={BROADCAST_TYPES}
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
          data={RECIPIENT_OPTIONS}
          value={selectedRecipient}
          onChange={val => setSelectedRecipient(val)}
          placeholder="Select recipient"
        />
        <Text style={styles.helperText}>
          This broadcast will alert everyone in the society.
        </Text>

        <SubmitButton
          title="Send to all residents"
          onPress={handleOpenConfirm}
          containerStyle={styles.sendBtnContainer}
        />
      </ScrollView>

      <ConfirmBroadcastModal
        visible={isConfirmVisible}
        onSendAlert={handleConfirmSend}
        onCancel={() => setIsConfirmVisible(false)}
      />
    </KeyboardAvoidingView>
  );
};

export default EmergencyBroadcastScreen;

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
    paddingTop: hp(1.2),
    paddingBottom: hp(4),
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
  sendBtnContainer: {
    paddingTop: hp(1.5),
  },
});
