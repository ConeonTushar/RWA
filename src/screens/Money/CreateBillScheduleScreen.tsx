import React, { useState } from 'react';
import {
  Alert,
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
import {
  BILL_PREVIEW_SCREEN,
  CREATE_BILL_SCHEDULE_SCREEN,
} from '../../navigations/url';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';

type DateFieldKey = 'billingMonth' | 'billDate' | 'dueDate';

const LATE_FEE_TYPE_OPTIONS: DropdownItem[] = [
  { id: 'Per Day Charge', name: 'Per Day Charge' },
  { id: 'Fixed Charge', name: 'Fixed Charge' },
  { id: 'Percentage', name: 'Percentage' },
  { id: 'None', name: 'None' },
];

const APPLY_LATE_FEE_OPTIONS: DropdownItem[] = [
  { id: 'After Grace Period', name: 'After Grace Period' },
  { id: 'Immediately After Due Date', name: 'Immediately After Due Date' },
  { id: 'None', name: 'None' },
];

const DATE_FIELD_TITLES: Record<DateFieldKey, string> = {
  billingMonth: 'Select billing month',
  billDate: 'Select bill date',
  dueDate: 'Select due date',
};

const CreateBillScheduleScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<SCREENPARAMS>>();
  const route =
    useRoute<RouteProp<SCREENPARAMS, typeof CREATE_BILL_SCHEDULE_SCREEN>>();
  const insets = useSafeAreaInsets();
  const stepOneData = route.params;

  const [billingMonthDate, setBillingMonthDate] = useState<Date | null>(null);
  const [billDate, setBillDate] = useState<Date | null>(null);
  const [dueDate, setDueDate] = useState<Date | null>(null);
  const [activeDateField, setActiveDateField] = useState<DateFieldKey | null>(
    null,
  );

  const [gracePeriod, setGracePeriod] = useState('');
  const [lateFeeType, setLateFeeType] = useState<string | null>(null);
  const [lateFeeAmount, setLateFeeAmount] = useState('');
  const [applyLateFee, setApplyLateFee] = useState<string | null>(null);
  const [isMonthlyRecurring, setIsMonthlyRecurring] = useState(true);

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
    if (field === 'billingMonth') setBillingMonthDate(date);
    else if (field === 'billDate') setBillDate(date);
    else if (field === 'dueDate') setDueDate(date);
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

  const handleContinue = () => {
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
    const validGraceDays = Number.isNaN(graceDays) || graceDays < 0 ? 0 : graceDays;
    const lateFeeStartsDate = moment(dueDate).add(
      validGraceDays > 0 ? validGraceDays + 1 : 1,
      'days',
    );

    const formattedLateFeeAmount = lateFeeAmount.trim()
      ? `₹${lateFeeAmount.trim()}`
      : '₹0';

    navigation.navigate(BILL_PREVIEW_SCREEN, {
      billTitle: stepOneData?.billTitle || 'Monthly Maintenance',
      billType: stepOneData?.billType || 'Maintenance',
      amount: stepOneData?.amount || '3,000',
      billingScope: stepOneData?.billingScope || 'Entire Society',
      block: stepOneData?.block,
      flatNumber: stepOneData?.flatNumber,
      description:
        stepOneData?.description ||
        `${stepOneData?.billTitle || 'Monthly maintenance'} charges for ${moment(
          billingMonthDate,
        ).format('MMMM YYYY')}`,
      billDate: moment(billDate).format('DD MMMM YYYY'),
      dueDate: moment(dueDate).format('DD MMMM YYYY'),
      gracePeriod: `${validGraceDays} ${validGraceDays === 1 ? 'Day' : 'Days'}`,
      lateFeeType: lateFeeType || 'None',
      lateFeeAmount: formattedLateFeeAmount,
      lateFeeStarts: lateFeeStartsDate.format('DD MMMM YYYY'),
      repeatBill: isMonthlyRecurring ? 'Yes' : 'No',
      repeatFrequency: isMonthlyRecurring ? 'Every Month' : 'One-Time',
      repeatUntil: isMonthlyRecurring ? 'Until Cancelled' : 'N/A',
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

          <View style={styles.recurringRow}>
            <Text style={styles.recurringLabel}>Monthly Recurring Bill</Text>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => setIsMonthlyRecurring(prev => !prev)}
              style={[
                styles.recurringPill,
                isMonthlyRecurring
                  ? styles.recurringPillYes
                  : styles.recurringPillNo,
              ]}
            >
              <Text
                style={[
                  styles.recurringPillText,
                  isMonthlyRecurring
                    ? styles.recurringPillTextYes
                    : styles.recurringPillTextNo,
                ]}
              >
                {isMonthlyRecurring ? 'Yes' : 'No'}
              </Text>
            </TouchableOpacity>
          </View>

          <SubmitButton
            title="Continue"
            onPress={handleContinue}
            containerStyle={styles.submitSpacing}
          />
        </ScrollView>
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

export default CreateBillScheduleScreen;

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
    paddingTop: hp(1.5),
  },
  fieldSpacing: {
    marginBottom: hp(2.2),
  },
  recurringRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: hp(0.8),
    marginBottom: hp(1.5),
  },
  recurringLabel: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
  },
  recurringPill: {
    paddingHorizontal: wp(3.8),
    paddingVertical: hp(0.5),
    borderRadius: wp(4),
  },
  recurringPillYes: {
    backgroundColor: '#DCFCE7',
  },
  recurringPillNo: {
    backgroundColor: COLORS.lightGrey,
  },
  recurringPillText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.xsmall,
  },
  recurringPillTextYes: {
    color: '#16A34A',
  },
  recurringPillTextNo: {
    color: COLORS.textSecondary,
  },
  submitSpacing: {
    marginTop: hp(1),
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
