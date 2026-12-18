import React, { useMemo, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  CustomDropdown,
  DropdownItem,
  InputBox,
  SubmitButton,
} from '../../components/elements';
import { MoneyDetailHeader } from '../../components/money';
import { SCREENPARAMS } from '../../navigations/types';
import { CREATE_BILL_SCHEDULE_SCREEN } from '../../navigations/url';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';

const BILL_TYPE_OPTIONS: DropdownItem[] = [
  { id: 'Maintenance', name: 'Maintenance' },
  { id: 'Repair & Maintenance', name: 'Repair & Maintenance' },
  { id: 'Utility', name: 'Utility' },
  { id: 'Amenity', name: 'Amenity' },
  { id: 'Penalty', name: 'Penalty' },
  { id: 'Other', name: 'Other' },
];

const BILLING_SCOPE_OPTIONS: DropdownItem[] = [
  { id: 'Entire Society', name: 'Entire Society' },
  { id: 'Select Block', name: 'Select Block' },
  { id: 'Individual', name: 'Individual' },
];

const BLOCK_OPTIONS: DropdownItem[] = [
  { id: 'Block A', name: 'Block A' },
  { id: 'Block B', name: 'Block B' },
  { id: 'Block C', name: 'Block C' },
  { id: 'Block D', name: 'Block D' },
];

const FLAT_OPTIONS: DropdownItem[] = [
  { id: '101', name: '101' },
  { id: '102', name: '102' },
  { id: '201', name: '201' },
  { id: '202', name: '202' },
  { id: '301', name: '301' },
  { id: '302', name: '302' },
  { id: '401', name: '401' },
  { id: '402', name: '402' },
];

const CreateBillScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<SCREENPARAMS>>();
  const insets = useSafeAreaInsets();

  const [billTitle, setBillTitle] = useState('');
  const [billType, setBillType] = useState<string | null>(null);
  const [amount, setAmount] = useState('');
  const [billingScope, setBillingScope] = useState<string | null>(null);
  const [block, setBlock] = useState<string | null>(null);
  const [flatNumber, setFlatNumber] = useState<string | null>(null);
  const [description, setDescription] = useState('');

  const showBlockField = useMemo(
    () =>
      billingScope === null ||
      billingScope === 'Select Block' ||
      billingScope === 'Individual',
    [billingScope],
  );

  const showFlatField = useMemo(
    () => billingScope === null || billingScope === 'Individual',
    [billingScope],
  );

  const handleContinue = () => {
    if (!billTitle.trim()) {
      Alert.alert('Missing Bill Title', 'Please enter a bill title.');
      return;
    }
    if (!billType) {
      Alert.alert('Missing Bill Type', 'Please select a bill type.');
      return;
    }
    const numericAmount = Number(amount.replace(/,/g, '').trim());
    if (!amount.trim() || Number.isNaN(numericAmount) || numericAmount <= 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid amount in rupees.');
      return;
    }
    if (!billingScope) {
      Alert.alert('Missing Billing Scope', 'Please select a billing scope.');
      return;
    }
    if (
      (billingScope === 'Select Block' || billingScope === 'Individual') &&
      !block
    ) {
      Alert.alert('Missing Block', 'Please select a block.');
      return;
    }
    if (billingScope === 'Individual' && !flatNumber) {
      Alert.alert('Missing Flat Number', 'Please select a flat number.');
      return;
    }

    navigation.navigate(CREATE_BILL_SCHEDULE_SCREEN, {
      billTitle: billTitle.trim(),
      billType,
      amount: numericAmount.toLocaleString('en-IN'),
      billingScope,
      block: block ?? undefined,
      flatNumber: flatNumber ?? undefined,
      description: description.trim() || undefined,
    });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flexOne}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.headerWrapper}>
          <MoneyDetailHeader
            title="Create Bill"
            onBackPress={() => navigation.goBack()}
          />
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: Math.max(insets.bottom, hp(3)) },
          ]}
        >
          <InputBox
            label="Bill Title"
            required
            value={billTitle}
            onChangeText={setBillTitle}
            placeholder="For example Lift repair"
            autoCapitalize="sentences"
            containerStyle={styles.fieldSpacing}
          />

          <CustomDropdown
            label="Bill Type"
            required
            data={BILL_TYPE_OPTIONS}
            value={billType}
            onChange={val => setBillType(val)}
            placeholder="Select category"
            containerStyle={styles.fieldSpacing}
          />

          <InputBox
            label="Amount (rupees)"
            required
            value={amount}
            onChangeText={setAmount}
            placeholder="Enter amount"
            keyboardType="numeric"
            leftIcon={<Text style={styles.rupeePrefix}>₹</Text>}
            containerStyle={styles.fieldSpacing}
          />

          <CustomDropdown
            label="Billing Scope"
            required
            data={BILLING_SCOPE_OPTIONS}
            value={billingScope}
            onChange={val => {
              setBillingScope(val);
              if (val === 'Entire Society') {
                setBlock(null);
                setFlatNumber(null);
              } else if (val === 'Select Block') {
                setFlatNumber(null);
              }
            }}
            placeholder="Entire Society /Select Block / Individual"
            containerStyle={styles.fieldSpacing}
          />

          {showBlockField && (
            <CustomDropdown
              label="Block"
              required
              data={BLOCK_OPTIONS}
              value={block}
              onChange={val => setBlock(val)}
              placeholder="Select block"
              containerStyle={styles.fieldSpacing}
            />
          )}

          {showFlatField && (
            <CustomDropdown
              label="Flat Number"
              required
              data={FLAT_OPTIONS}
              value={flatNumber}
              onChange={val => setFlatNumber(val)}
              placeholder="Select flat"
              containerStyle={styles.fieldSpacing}
            />
          )}

          <InputBox
            label="Description"
            value={description}
            onChangeText={setDescription}
            placeholder="Add description"
            multiline
            numberOfLines={3}
            autoCapitalize="sentences"
            containerStyle={styles.fieldSpacing}
          />

          <SubmitButton
            title="Continue"
            onPress={handleContinue}
            containerStyle={styles.submitSpacing}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default CreateBillScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  flexOne: {
    flex: 1,
  },
  headerWrapper: {
    paddingHorizontal: wp(4),
    paddingTop: hp(0.5),
  },
  scrollContent: {
    paddingHorizontal: wp(5),
    paddingTop: hp(1.5),
  },
  fieldSpacing: {
    marginBottom: hp(2.2),
  },
  rupeePrefix: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.placeholder,
  },
  submitSpacing: {
    marginTop: hp(1),
  },
});
