import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import DateTimePicker, {
  DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import moment from 'moment';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  CustomDropdown,
  DropdownItem,
  InputBox,
  SubmitButton,
  VectorIcon,
} from '../../components/elements';
import { MoneyDetailHeader } from '../../components/money';
import { SCREENPARAMS } from '../../navigations/types';
import { BILL_PREVIEW_SCREEN, CREATE_BILL_SCREEN } from '../../navigations/url';
import { useAppDispatch, useAppSelector } from '../../stores/hooks';
import { showToast } from '../../services/helper';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import { selectUpdatingBillRule } from './Services/MoneySelectors';
import { fetchBillRules, updateBillRule } from './Services/MoneySlices';
import { CreateBillRulePayload } from './Services/MoneyTypes';

type DateFieldKey = 'billingMonth' | 'billDate' | 'dueDate';

const BILL_TYPE_OPTIONS: DropdownItem[] = [
  { id: 'maintenance', name: 'Maintenance' },
  { id: 'repair_maintenance', name: 'Repair & Maintenance' },
  { id: 'utility', name: 'Utility' },
  { id: 'amenity', name: 'Amenity' },
  { id: 'parking', name: 'Parking' },
  { id: 'penalty', name: 'Penalty' },
  { id: 'other', name: 'Other' },
];

const BILLING_SCOPE_OPTIONS: DropdownItem[] = [
  { id: 'entire_society', name: 'Entire Society' },
  { id: 'block', name: 'Select Block' },
  { id: 'individual', name: 'Individual' },
];

const BLOCK_OPTIONS: DropdownItem[] = [
  { id: 'Tower A', name: 'Tower A' },
  { id: 'Tower B', name: 'Tower B' },
  { id: 'Block A', name: 'Block A' },
  { id: 'Block B', name: 'Block B' },
  { id: 'Block C', name: 'Block C' },
  { id: 'Block D', name: 'Block D' },
];

const FLAT_OPTIONS: DropdownItem[] = [
  { id: 1, name: '101' },
  { id: 2, name: '102' },
  { id: 3, name: '201' },
  { id: 4, name: '202' },
  { id: 5, name: '301' },
  { id: 6, name: '302' },
  { id: 7, name: '401' },
  { id: 8, name: '402' },
];

const LATE_FEE_TYPE_OPTIONS: DropdownItem[] = [
  { id: 'per_day_charge', name: 'Per Day Charge' },
  { id: 'fixed_amount', name: 'Fixed Amount' },
  { id: 'percentage', name: 'Percentage' },
  { id: 'none', name: 'None' },
];

const APPLY_LATE_FEE_OPTIONS: DropdownItem[] = [
  { id: 'after_grace_period', name: 'After Grace Period' },
  { id: 'immediately_after_due_date', name: 'Immediately After Due Date' },
  { id: 'none', name: 'None' },
];

const REPEAT_FREQUENCY_OPTIONS: DropdownItem[] = [
  { id: 'every_month', name: 'Every Month' },
  { id: 'quarterly', name: 'Quarterly' },
  { id: 'half_yearly', name: 'Half Yearly' },
  { id: 'yearly', name: 'Yearly' },
  { id: 'one_time', name: 'One-Time' },
];

const REPEAT_UNTIL_OPTIONS: DropdownItem[] = [
  { id: 'until_cancelled', name: 'Until Cancelled' },
  { id: 'end_date', name: 'End Date' },
];

const DATE_FIELD_TITLES: Record<DateFieldKey, string> = {
  billingMonth: 'Select billing month',
  billDate: 'Select bill date',
  dueDate: 'Select due date',
};

const parseApiDate = (value?: string | null): Date | null => {
  if (!value) {
    return null;
  }
  const parsed = moment(value, [
    'DD/MM/YYYY',
    'YYYY-MM-DD',
    'DD MMMM YYYY',
    moment.ISO_8601,
  ]);
  return parsed.isValid() ? parsed.toDate() : null;
};

const findOptionLabel = (
  options: DropdownItem[],
  id: string | number | null | undefined,
  fallback = '',
) => options.find(opt => String(opt.id) === String(id))?.name || fallback;

const normalizeOptionId = (
  options: DropdownItem[],
  value?: string | null,
): string | null => {
  if (!value) {
    return null;
  }
  const normalized = value.trim().toLowerCase().replace(/\s+/g, '_');
  const matched = options.find(
    opt =>
      String(opt.id).toLowerCase() === normalized ||
      opt.name.trim().toLowerCase().replace(/\s+/g, '_') === normalized,
  );
  return matched ? String(matched.id) : value;
};

const CreateBillScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<SCREENPARAMS>>();
  const route = useRoute<RouteProp<SCREENPARAMS, typeof CREATE_BILL_SCREEN>>();
  const insets = useSafeAreaInsets();
  const [keyboardHeight, setKeyboardHeight] = useState(0);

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
  const dispatch = useAppDispatch();

  const existingRule = route.params?.billRule;
  const existingDetails = existingRule?.billingDetails;
  const existingRecurring = existingRule?.recurringSettings;
  const isEditMode = Boolean(existingRule?.id);
  const updatingBillRule = useAppSelector(selectUpdatingBillRule);

  const [billTitle, setBillTitle] = useState(existingRule?.billTitle ?? '');
  const [billType, setBillType] = useState<string | null>(
    normalizeOptionId(BILL_TYPE_OPTIONS, existingRule?.billType),
  );
  const [amount, setAmount] = useState(
    existingRule?.amount !== undefined ? String(existingRule.amount) : '',
  );
  const [billingScope, setBillingScope] = useState<string | null>(
    normalizeOptionId(BILLING_SCOPE_OPTIONS, existingRule?.billingScope),
  );
  const [block, setBlock] = useState<string | null>(
    existingRule?.blockName ?? null,
  );
  const [flatNumber, setFlatNumber] = useState<string | number | null>(
    existingRule?.flatMappingId ?? null,
  );
  const [description, setDescription] = useState(
    existingDetails?.description ?? existingRule?.description ?? '',
  );

  const [billingMonthDate, setBillingMonthDate] = useState<Date | null>(() =>
    parseApiDate(existingDetails?.billingMonth ?? existingRule?.billingMonth),
  );
  const [billDate, setBillDate] = useState<Date | null>(() =>
    parseApiDate(existingDetails?.billDate ?? existingRule?.billDate),
  );
  const [dueDate, setDueDate] = useState<Date | null>(() =>
    parseApiDate(existingDetails?.dueDate ?? existingRule?.dueDate),
  );
  const [activeDateField, setActiveDateField] = useState<DateFieldKey | null>(
    null,
  );

  const existingGrace =
    existingDetails?.gracePeriodDays ?? existingRule?.gracePeriodDays;
  const existingLateFeeAmt =
    existingDetails?.lateFeeAmount ?? existingRule?.lateFeeAmount;

  const [gracePeriod, setGracePeriod] = useState(
    existingGrace !== undefined && existingGrace !== null
      ? String(existingGrace)
      : '',
  );
  const [lateFeeType, setLateFeeType] = useState<string | null>(
    normalizeOptionId(
      LATE_FEE_TYPE_OPTIONS,
      existingDetails?.lateFeeType ?? existingRule?.lateFeeType,
    ),
  );
  const [lateFeeAmount, setLateFeeAmount] = useState(
    existingLateFeeAmt !== undefined && existingLateFeeAmt !== null
      ? String(existingLateFeeAmt)
      : '',
  );
  const [applyLateFee, setApplyLateFee] = useState<string | null>(
    normalizeOptionId(
      APPLY_LATE_FEE_OPTIONS,
      existingDetails?.applyLateFeeOn ?? existingRule?.applyLateFeeOn,
    ),
  );
  const [repeatFrequency, setRepeatFrequency] = useState<string | null>(
    normalizeOptionId(
      REPEAT_FREQUENCY_OPTIONS,
      existingRecurring?.repeatFrequency ?? existingRule?.repeatFrequency,
    ),
  );
  const [isMonthlyRecurring, setIsMonthlyRecurring] = useState(
    existingRecurring?.isRecurring ?? existingRule?.isRecurring ?? true,
  );
  const [repeatUntil, setRepeatUntil] = useState<string | null>(
    normalizeOptionId(
      REPEAT_UNTIL_OPTIONS,
      existingRecurring?.repeatUntilType ??
        existingRecurring?.repeatUntil ??
        existingRule?.repeatUntilType,
    ),
  );
  const [isActiveStatus, setIsActiveStatus] = useState(
    existingRule?.status ? existingRule.status === 'active' : true,
  );

  const showBlockField = useMemo(
    () =>
      billingScope === null ||
      billingScope === 'block' ||
      billingScope === 'individual',
    [billingScope],
  );

  const showFlatField = useMemo(
    () => billingScope === null || billingScope === 'individual',
    [billingScope],
  );

  const getActiveDateValue = (): Date => {
    if (activeDateField === 'billingMonth') {
      return billingMonthDate ?? new Date();
    }
    if (activeDateField === 'billDate') {
      return billDate ?? new Date();
    }
    if (activeDateField === 'dueDate') {
      return dueDate ?? new Date();
    }
    return new Date();
  };

  const applySelectedDate = (field: DateFieldKey, date: Date) => {
    if (field === 'billingMonth') {
      setBillingMonthDate(date);
    } else if (field === 'billDate') {
      setBillDate(date);
    } else if (field === 'dueDate') {
      setDueDate(date);
    }
  };

  const handleDateChange = (event: DateTimePickerEvent, pickedDate?: Date) => {
    const currentField = activeDateField;
    if (Platform.OS === 'android') {
      setActiveDateField(null);
      if (event.type !== 'dismissed' && pickedDate && currentField) {
        applySelectedDate(currentField, pickedDate);
      }
      return;
    }

    if (pickedDate && currentField) {
      applySelectedDate(currentField, pickedDate);
    }
  };

  const handleSubmit = async () => {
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
    if (billingScope === 'block' && !block) {
      Alert.alert('Missing Block', 'Please select a block.');
      return;
    }
    if (billingScope === 'individual' && !flatNumber) {
      Alert.alert('Missing Flat Number', 'Please select a flat number.');
      return;
    }
    if (!billingMonthDate) {
      Alert.alert('Missing Billing Month', 'Please select a billing month.');
      return;
    }
    if (!billDate) {
      Alert.alert('Missing Bill Date', 'Please select a bill date.');
      return;
    }
    if (!dueDate) {
      Alert.alert('Missing Due Date', 'Please select a due date.');
      return;
    }

    const graceDays = Number(gracePeriod.trim() || '0');
    const validGraceDays =
      Number.isNaN(graceDays) || graceDays < 0 ? 0 : graceDays;
    const numericLateFee = Number(
      lateFeeAmount.replace(/,/g, '').trim() || '0',
    );
    const validLateFeeAmount =
      Number.isNaN(numericLateFee) || numericLateFee < 0 ? 0 : numericLateFee;

    const resolvedDescription =
      description.trim() ||
      `${billTitle.trim()} charges for ${moment(billingMonthDate).format(
        'MMMM YYYY',
      )}`;

    const billRulePayload: CreateBillRulePayload = {
      billTitle: billTitle.trim(),
      billType,
      amount: numericAmount,
      billingScope: billingScope as CreateBillRulePayload['billingScope'],
      ...(billingScope === 'block' && block ? { blockName: block } : {}),
      ...(billingScope === 'individual' && flatNumber
        ? { flatMappingId: Number(flatNumber) }
        : {}),
      description: resolvedDescription,
      billingMonth: moment(billingMonthDate).format('DD/MM/YYYY'),
      billDate: moment(billDate).format('DD/MM/YYYY'),
      dueDate: moment(dueDate).format('DD/MM/YYYY'),
      gracePeriodDays: validGraceDays,
      ...(lateFeeType && lateFeeType !== 'none' ? { lateFeeType } : {}),
      ...(validLateFeeAmount > 0 ? { lateFeeAmount: validLateFeeAmount } : {}),
      ...(applyLateFee && applyLateFee !== 'none'
        ? { applyLateFeeOn: applyLateFee }
        : {}),
      isRecurring: isMonthlyRecurring,
      repeatFrequency:
        repeatFrequency || (isMonthlyRecurring ? 'every_month' : 'one_time'),
      repeatUntilType:
        repeatUntil || (isMonthlyRecurring ? 'until_cancelled' : 'end_date'),
      status: isActiveStatus ? 'active' : 'inactive',
    };

    if (isEditMode && existingRule?.id) {
      try {
        const result = await dispatch(
          updateBillRule({
            id: existingRule.id,
            data: billRulePayload,
          }),
        ).unwrap();
        dispatch(fetchBillRules({ page: 1, limit: 20 }));
        showToast({
          type: 'success',
          title: result?.message || 'Bill rule updated successfully',
        });
        navigation.goBack();
      } catch (err: any) {
        showToast({
          type: 'error',
          title:
            typeof err === 'string'
              ? err
              : 'Failed to update bill rule. Please try again.',
        });
      }
      return;
    }

    const lateFeeStartsDate = moment(dueDate).add(
      validGraceDays > 0 ? validGraceDays + 1 : 1,
      'days',
    );
    const formattedLateFeeAmount = validLateFeeAmount
      ? `₹${validLateFeeAmount.toLocaleString('en-IN')}`
      : '₹0';

    navigation.navigate(BILL_PREVIEW_SCREEN, {
      billRulePayload,
      billTitle: billTitle.trim(),
      billType: findOptionLabel(BILL_TYPE_OPTIONS, billType, billType),
      amount: numericAmount.toLocaleString('en-IN'),
      billingScope: findOptionLabel(
        BILLING_SCOPE_OPTIONS,
        billingScope,
        billingScope,
      ),
      block: block ?? undefined,
      flatNumber: flatNumber
        ? findOptionLabel(FLAT_OPTIONS, flatNumber, String(flatNumber))
        : undefined,
      description: resolvedDescription,
      billDate: moment(billDate).format('DD MMMM YYYY'),
      dueDate: moment(dueDate).format('DD MMMM YYYY'),
      gracePeriod: `${validGraceDays} ${validGraceDays === 1 ? 'Day' : 'Days'}`,
      lateFeeType: findOptionLabel(LATE_FEE_TYPE_OPTIONS, lateFeeType, 'None'),
      lateFeeAmount: formattedLateFeeAmount,
      lateFeeStarts: lateFeeStartsDate.format('DD MMMM YYYY'),
      repeatBill: isMonthlyRecurring ? 'Yes' : 'No',
      repeatFrequency: findOptionLabel(
        REPEAT_FREQUENCY_OPTIONS,
        billRulePayload.repeatFrequency,
        'Every Month',
      ),
      repeatUntil: findOptionLabel(
        REPEAT_UNTIL_OPTIONS,
        billRulePayload.repeatUntilType,
        'Until Cancelled',
      ),
      status: isActiveStatus ? 'Active' : 'Inactive',
    });
  };

  const renderDateField = (
    label: string,
    fieldKey: DateFieldKey,
    dateValue: Date | null,
  ) => (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={() => setActiveDateField(fieldKey)}
    >
      <View pointerEvents="none">
        <InputBox
          label={label}
          required
          value={dateValue ? moment(dateValue).format('DD / MM / YYYY') : ''}
          placeholder="DD / MM / YYYY"
          editable={false}
          rightIcon={
            <VectorIcon
              type="Feather"
              name="calendar"
              size={wp(4.6)}
              color={COLORS.darkText}
            />
          }
          containerStyle={styles.fieldSpacing}
        />
      </View>
    </TouchableOpacity>
  );

  const renderStatusToggleRow = (
    label: string,
    value: boolean,
    onToggle: () => void,
    activeLabel: string,
    inactiveLabel: string,
  ) => (
    <View style={styles.toggleRow}>
      <Text style={styles.toggleLabel}>{label}</Text>
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={onToggle}
        style={[
          styles.togglePill,
          value ? styles.togglePillActive : styles.togglePillInactive,
        ]}
      >
        <Text
          style={[
            styles.togglePillText,
            value ? styles.togglePillTextActive : styles.togglePillTextInactive,
          ]}
        >
          {value ? activeLabel : inactiveLabel}
        </Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.headerWrapper}>
        <MoneyDetailHeader
          title={isEditMode ? 'Edit Bill' : 'Create Bill'}
          onBackPress={() => navigation.goBack()}
        />
      </View>

      <KeyboardAvoidingView
        style={[
          styles.flexOne,
          Platform.OS === 'android' && keyboardHeight > 0
            ? { paddingBottom: keyboardHeight }
            : null,
        ]}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? insets.top : 0}
      >
        <ScrollView
          style={styles.flexOne}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          automaticallyAdjustKeyboardInsets
          contentContainerStyle={styles.scrollContent}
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
              if (val === 'entire_society') {
                setBlock(null);
                setFlatNumber(null);
              } else if (val === 'block') {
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

          {renderDateField('Billing Month', 'billingMonth', billingMonthDate)}
          {renderDateField('Bill Date', 'billDate', billDate)}
          {renderDateField('Due Date', 'dueDate', dueDate)}

          <InputBox
            label="Grace Period"
            value={gracePeriod}
            onChangeText={setGracePeriod}
            placeholder="Enter days"
            keyboardType="numeric"
            containerStyle={styles.fieldSpacing}
          />

          <CustomDropdown
            label="Late Fee Type"
            data={LATE_FEE_TYPE_OPTIONS}
            value={lateFeeType}
            onChange={val => setLateFeeType(val)}
            placeholder="Select option"
            containerStyle={styles.fieldSpacing}
          />

          <InputBox
            label="Late Fee Amount"
            value={lateFeeAmount}
            onChangeText={setLateFeeAmount}
            placeholder="Enter amount"
            keyboardType="numeric"
            containerStyle={styles.fieldSpacing}
          />

          <CustomDropdown
            label="Apply Late Fee"
            data={APPLY_LATE_FEE_OPTIONS}
            value={applyLateFee}
            onChange={val => setApplyLateFee(val)}
            placeholder="Select option"
            containerStyle={styles.fieldSpacing}
          />

          <CustomDropdown
            label="Repeat Until"
            data={REPEAT_FREQUENCY_OPTIONS}
            value={repeatFrequency}
            onChange={val => setRepeatFrequency(val)}
            placeholder="Select Option"
            containerStyle={styles.fieldSpacing}
          />

          {renderStatusToggleRow(
            'Monthly Recurring Bill',
            isMonthlyRecurring,
            () => setIsMonthlyRecurring(prev => !prev),
            'Yes',
            'No',
          )}

          <CustomDropdown
            label="Repeat Until"
            data={REPEAT_UNTIL_OPTIONS}
            value={repeatUntil}
            onChange={val => setRepeatUntil(val)}
            placeholder="Select Option"
            containerStyle={styles.fieldSpacing}
          />

          {renderStatusToggleRow(
            'Status',
            isActiveStatus,
            () => setIsActiveStatus(prev => !prev),
            'Active',
            'Inactive',
          )}
        </ScrollView>

        <View style={styles.footerContainer}>
          <SubmitButton
            title={isEditMode ? 'Save Changes' : 'Submit'}
            loading={updatingBillRule}
            onPress={handleSubmit}
            containerStyle={styles.submitSpacing}
          />
        </View>
      </KeyboardAvoidingView>

      <Modal
        visible={Boolean(activeDateField) && Platform.OS === 'ios'}
        transparent
        animationType="fade"
        onRequestClose={() => setActiveDateField(null)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setActiveDateField(null)}
        >
          <Pressable style={styles.iosPickerCard} onPress={() => {}}>
            <View style={styles.iosPickerHeader}>
              <Text style={styles.iosPickerTitle}>
                {activeDateField ? DATE_FIELD_TITLES[activeDateField] : ''}
              </Text>
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => {
                  if (activeDateField) {
                    applySelectedDate(activeDateField, getActiveDateValue());
                  }
                  setActiveDateField(null);
                }}
              >
                <Text style={styles.iosPickerDone}>Done</Text>
              </TouchableOpacity>
            </View>
            <DateTimePicker
              value={getActiveDateValue()}
              mode="date"
              display="spinner"
              onChange={handleDateChange}
            />
          </Pressable>
        </Pressable>
      </Modal>

      {Boolean(activeDateField) && Platform.OS === 'android' && (
        <DateTimePicker
          value={getActiveDateValue()}
          mode="date"
          onChange={handleDateChange}
        />
      )}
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
    paddingTop: Platform.OS === 'ios' ? hp(0.5) : 0,
  },
  scrollContent: {
    paddingHorizontal: wp(5),
    paddingTop: hp(0.8),
    paddingBottom: hp(1),
  },
  footerContainer: {
    paddingHorizontal: wp(5),
    paddingVertical: hp(1.2),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.cardBorder,
  },
  fieldSpacing: {
    marginBottom: hp(1.5),
  },
  rupeePrefix: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.placeholder,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: hp(0.6),
    marginBottom: hp(1),
  },
  toggleLabel: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
  },
  togglePill: {
    paddingHorizontal: wp(3.8),
    paddingVertical: hp(0.5),
    borderRadius: wp(4),
  },
  togglePillActive: {
    backgroundColor: '#DCFCE7',
  },
  togglePillInactive: {
    backgroundColor: COLORS.lightGrey,
  },
  togglePillText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.xsmall,
  },
  togglePillTextActive: {
    color: '#16A34A',
  },
  togglePillTextInactive: {
    color: COLORS.textSecondary,
  },
  submitSpacing: {
    paddingTop: 0,
    marginTop: 0,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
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
