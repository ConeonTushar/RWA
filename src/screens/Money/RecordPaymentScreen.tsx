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
import { FloatingLabelInput } from '../../components/complaints';
import { SubmitButton, VectorIcon } from '../../components/elements';
import {
  MoneyDetailHeader,
  SelectableGridOption,
  SelectableOptionGrid,
  SelectedFlatSummary,
} from '../../components/money';
import { SCREENPARAMS } from '../../navigations/types';
import { RECORD_PAYMENT_SCREEN } from '../../navigations/url';
import { useAppDispatch, useAppSelector } from '../../stores/hooks';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import { selectRecordingPayment } from './Services/MoneySelectors';
import { recordPayment } from './Services/MoneySlices';

const PAYMENT_MODES: SelectableGridOption[] = [
  { id: 'cash', label: 'Cash' },
  { id: 'cheque', label: 'Cheque' },
  { id: 'upi', label: 'UPI to society account' },
  { id: 'bank_transfer', label: 'Bank transfer' },
];

const RecordPaymentScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<SCREENPARAMS>>();
  const route =
    useRoute<RouteProp<SCREENPARAMS, typeof RECORD_PAYMENT_SCREEN>>();
  const flat = route.params?.flat;
  const rawFlat = flat?.flatNumber || 'B-204';
  const flatNumber = rawFlat.startsWith('Flat ') ? rawFlat : `Flat ${rawFlat}`;
  const residentName = flat?.residentName || 'Rahul Sharma';
  const outstandingAmount = flat?.amountDue || '₹2,500';
  const numericDefault = outstandingAmount.replace(/[^0-9.,]/g, '') || '2,500';

  const dispatch = useAppDispatch();
  const recordingPayment = useAppSelector(selectRecordingPayment);

  const [amountReceived, setAmountReceived] = useState(numericDefault);
  const [paymentMode, setPaymentMode] = useState<string>('cash');
  const [referenceNumber, setReferenceNumber] = useState('');
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);

  const dateReceived = selectedDate
    ? moment(selectedDate).format('DD-MM-YYYY')
    : '';

  const handleDateChange = (event: DateTimePickerEvent, pickedDate?: Date) => {
    if (Platform.OS === 'android') {
      setShowDatePicker(false);
      if (event.type !== 'dismissed' && pickedDate) {
        setSelectedDate(pickedDate);
      }
      return;
    }

    if (pickedDate) {
      setSelectedDate(pickedDate);
    }
  };

  const handleSave = async () => {
    if (recordingPayment) return;

    const numericAmount = Number(amountReceived.replace(/,/g, '').trim());
    if (
      !amountReceived.trim() ||
      Number.isNaN(numericAmount) ||
      numericAmount <= 0
    ) {
      Alert.alert('Invalid amount', 'Please enter a valid amount received.');
      return;
    }

    if (!selectedDate) {
      Alert.alert('Missing date', 'Please select the payment date.');
      return;
    }

    const flatId = Number(flat?.id);
    if (!flat?.id || Number.isNaN(flatId)) {
      Alert.alert('Missing flat', 'Unable to identify the selected flat.');
      return;
    }

    const referenceNo =
      paymentMode === 'cash' ? null : referenceNumber.trim() || null;

    try {
      await dispatch(
        recordPayment({
          flatId,
          amount: numericAmount,
          paymentMode,
          referenceNo,
          paymentDate: moment(selectedDate).format('YYYY-MM-DD'),
        }),
      ).unwrap();

      Alert.alert(
        'Payment recorded',
        `Receipt of ₹${amountReceived} sent for ${flatNumber}.`,
        [{ text: 'OK', onPress: () => navigation.goBack() }],
      );
    } catch (error: any) {
      Alert.alert(
        'Failed to record payment',
        typeof error === 'string' ? error : 'Please try again.',
      );
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.headerWrapper}>
          <MoneyDetailHeader
            title="Record payment"
            onBackPress={() => navigation.goBack()}
          />
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.scrollContent}
        >
          <SelectedFlatSummary
            flatNumber={flatNumber}
            subtitle={`Tower B · ${residentName}`}
            outstandingAmount={outstandingAmount}
          />

          <FloatingLabelInput
            label="Amount received*"
            value={amountReceived}
            onChangeText={setAmountReceived}
            prefix="₹"
            keyboardType="numeric"
            containerStyle={styles.fieldSpacing}
          />

          <SelectableOptionGrid
            title="Payment Mode"
            required
            options={PAYMENT_MODES}
            selectedId={paymentMode}
            onSelect={setPaymentMode}
            containerStyle={styles.modeSpacing}
          />

          <FloatingLabelInput
            label="Cheque or reference number"
            value={referenceNumber}
            onChangeText={setReferenceNumber}
            placeholder="Enter reference number"
            containerStyle={styles.fieldSpacing}
          />

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => setShowDatePicker(true)}
          >
            <View pointerEvents="none">
              <FloatingLabelInput
                label="Date received*"
                value={dateReceived}
                onChangeText={() => {}}
                placeholder="DD / MM / YYYY"
                editable={false}
                rightIcon={
                  <VectorIcon
                    type="Feather"
                    name="calendar"
                    size={wp(4.8)}
                    color={COLORS.darkText}
                  />
                }
                containerStyle={styles.fieldSpacing}
              />
            </View>
          </TouchableOpacity>

          <Modal
            visible={showDatePicker && Platform.OS === 'ios'}
            transparent
            animationType="fade"
            onRequestClose={() => setShowDatePicker(false)}
          >
            <Pressable
              style={styles.modalBackdrop}
              onPress={() => setShowDatePicker(false)}
            >
              <Pressable style={styles.iosPickerCard} onPress={() => {}}>
                <View style={styles.iosPickerHeader}>
                  <Text style={styles.iosPickerTitle}>Select payment date</Text>
                  <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={() => {
                      if (!selectedDate) setSelectedDate(new Date());
                      setShowDatePicker(false);
                    }}
                  >
                    <Text style={styles.iosPickerDone}>Done</Text>
                  </TouchableOpacity>
                </View>
                <DateTimePicker
                  value={selectedDate ?? new Date()}
                  mode="date"
                  display="spinner"
                  onChange={handleDateChange}
                />
              </Pressable>
            </Pressable>
          </Modal>

          {showDatePicker && Platform.OS === 'android' && (
            <DateTimePicker
              value={selectedDate ?? new Date()}
              mode="date"
              onChange={handleDateChange}
            />
          )}

          <SubmitButton
            title="Save and send receipt"
            onPress={handleSave}
            loading={recordingPayment}
            containerStyle={styles.submitSpacing}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default RecordPaymentScreen;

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
    paddingTop: hp(1.2),
    paddingBottom: hp(4),
  },
  fieldSpacing: {
    marginTop: hp(2.2),
  },
  modeSpacing: {
    marginTop: hp(2.6),
  },
  submitSpacing: {
    marginTop: hp(2.2),
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'center',
    paddingHorizontal: wp(5),
  },
  iosPickerCard: {
    borderRadius: wp(4),
    backgroundColor: COLORS.white,
    paddingBottom: hp(1.5),
    overflow: 'hidden',
  },
  iosPickerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: wp(4),
    paddingVertical: hp(1.2),
    borderBottomWidth: 1,
    borderBottomColor: COLORS.cardBorder,
    backgroundColor: COLORS.white,
  },
  iosPickerTitle: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
  },
  iosPickerDone: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.greenPrimary,
  },
});
