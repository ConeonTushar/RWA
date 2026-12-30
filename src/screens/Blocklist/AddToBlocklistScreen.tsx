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
import InputBox from '../../components/elements/InputBox';
import SubmitButton from '../../components/elements/SubmitButton';
import { NoticeHeader } from '../../components/notices';
import { BlocklistEntryData } from '../../components/blocklist';
import { ADD_TO_BLOCKLIST_SCREEN } from '../../navigations/url';
import { SCREENPARAMS } from '../../navigations/types';

const AddToBlocklistScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<SCREENPARAMS>>();
  const route =
    useRoute<RouteProp<SCREENPARAMS, typeof ADD_TO_BLOCKLIST_SCREEN>>();

  const [mobile, setMobile] = useState('');
  const [fullName, setFullName] = useState('');
  const [reason, setReason] = useState('');

  const handleAddToBlocklist = () => {
    if (mobile.trim().length < 10) {
      Alert.alert(
        'Invalid mobile',
        'Please enter a valid 10-digit mobile number.',
      );
      return;
    }
    if (!fullName.trim()) {
      Alert.alert('Missing name', 'Please enter full name.');
      return;
    }
    if (!reason.trim()) {
      Alert.alert(
        'Missing reason',
        'Please enter a reason for adding this entry.',
      );
      return;
    }

    const newEntry: BlocklistEntryData = {
      id: `blk-${Date.now()}`,
      name: fullName.trim(),
      mobile: `+91 ${mobile.trim()}`,
      reason: reason.trim(),
      addedBy: 'Society Admin',
    };

    route.params?.onAddEntry?.(newEntry);
    Alert.alert('Added to blocklist', `${fullName.trim()} has been added.`, [
      { text: 'OK', onPress: () => navigation.goBack() },
    ]);
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.headerWrapper}>
        <NoticeHeader
          title="Add to blocklist"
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
            Take a clear photo of the person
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
          placeholder="Enter full name"
          containerStyle={styles.fieldSpacing}
        />

        <InputBox
          label="Reason"
          required
          multiline
          numberOfLines={4}
          value={reason}
          onChangeText={setReason}
          placeholder="Enter reason for adding this entry"
          containerStyle={styles.fieldSpacing}
        />

        <SubmitButton
          title="Add to blocklist"
          onPress={handleAddToBlocklist}
          containerStyle={styles.submitContainer}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default AddToBlocklistScreen;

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
  submitContainer: {
    paddingTop: hp(1.2),
  },
});
