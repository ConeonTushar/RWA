import React, { useEffect, useState } from 'react';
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
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FloatingLabelInput } from '../../components/complaints';
import {
  CustomDropdown,
  SubmitButton,
  VectorIcon,
} from '../../components/elements';
import {
  InvoiceUploadBox,
  MoneyDetailHeader,
  SelectableGridOption,
  SelectableOptionGrid,
} from '../../components/money';
import { SCREENPARAMS } from '../../navigations/types';
import { useAppDispatch, useAppSelector } from '../../stores/hooks';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import ImagePickerModal, { PickedImage } from '../../utils/ImagePickerModal';
import {
  selectAddingExpense,
  selectExpenseCategories,
  selectExpenseCategoriesError,
  selectExpenseCategoriesLoading,
} from './Services/MoneySelectors';
import { addExpense, fetchExpenseCategories } from './Services/MoneySlices';

const PAYMENT_MODES: SelectableGridOption[] = [
  {
    id: 'cash',
    label: 'Cash',
    icon: (
      <VectorIcon
        type="MaterialCommunityIcons"
        name="cash"
        size={wp(5.5)}
        color={COLORS.textSecondary}
      />
    ),
  },
  {
    id: 'cheque',
    label: 'Cheque',
    icon: (
      <VectorIcon
        type="MaterialCommunityIcons"
        name="checkbook"
        size={wp(5.5)}
        color={COLORS.textSecondary}
      />
    ),
  },
  {
    id: 'upi',
    label: 'UPI to society account',
    icon: (
      <VectorIcon
        type="MaterialIcons"
        name="qr-code-2"
        size={wp(5.5)}
        color={COLORS.textSecondary}
      />
    ),
  },
  {
    id: 'bank',
    label: 'Bank transfer',
    icon: (
      <VectorIcon
        type="MaterialCommunityIcons"
        name="bank-outline"
        size={wp(5.5)}
        color={COLORS.textSecondary}
      />
    ),
  },
];

const AddExpenseScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<SCREENPARAMS>>();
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
  const addingExpense = useAppSelector(selectAddingExpense);
  const expenseCategories = useAppSelector(selectExpenseCategories);
  const categoriesLoading = useAppSelector(selectExpenseCategoriesLoading);
  const categoriesError = useAppSelector(selectExpenseCategoriesError);

  useEffect(() => {
    dispatch(fetchExpenseCategories());
  }, [dispatch]);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<string | number | null>(null);
  const [amount, setAmount] = useState('');
  const [paidTo, setPaidTo] = useState('');
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [invoiceImage, setInvoiceImage] = useState<PickedImage | null>(null);
  const [imagePickerVisible, setImagePickerVisible] = useState(false);
  const [paymentMode, setPaymentMode] = useState<string>('cash');
  const [note, setNote] = useState('');

  const billDate = selectedDate
    ? moment(selectedDate).format('DD / MM / YYYY')
    : '';

  const invoiceFileName =
    invoiceImage?.name || (invoiceImage?.uri ? 'Invoice attached' : undefined);

  const handleAttachInvoice = () => {
    setImagePickerVisible(true);
  };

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

  const handleSubmit = async () => {
    if (addingExpense) return;

    if (!title.trim()) {
      Alert.alert('Missing title', 'Please enter what the expense is for.');
      return;
    }

    if (!category) {
      Alert.alert('Missing category', 'Please select an expense category.');
      return;
    }

    const numericAmount = Number(amount.replace(/,/g, '').trim());
    if (!amount.trim() || Number.isNaN(numericAmount) || numericAmount <= 0) {
      Alert.alert('Invalid amount', 'Please enter a valid amount.');
      return;
    }

    if (!paidTo.trim()) {
      Alert.alert('Missing payee', 'Please enter who the payment was made to.');
      return;
    }

    if (!selectedDate) {
      Alert.alert('Missing bill date', 'Please select the bill date.');
      return;
    }

    try {
      await dispatch(
        addExpense({
          categoryId: category,
          title: title.trim(),
          vendorName: paidTo.trim(),
          amount: numericAmount,
          paymentMode: paymentMode,
          expenseDate: moment(selectedDate).format('YYYY-MM-DD'),
          description: note.trim(),
          status: 'pending',
          invoice: invoiceImage,
        }),
      ).unwrap();

      Alert.alert(
        'Submitted for approval',
        `Expense "${title.trim()}" (₹${amount}) has been submitted for approval.`,
        [{ text: 'OK', onPress: () => navigation.goBack() }],
      );
    } catch (error: any) {
      Alert.alert(
        'Failed to submit expense',
        typeof error === 'string' ? error : 'Please try again.',
      );
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.headerWrapper}>
        <MoneyDetailHeader
          title="Add Expense"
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
          <FloatingLabelInput
            label="What is it for? *"
            value={title}
            onChangeText={setTitle}
            placeholder="For example Lift repair"
          />

          <CustomDropdown
            label="Category"
            required
            data={expenseCategories}
            value={category}
            onChange={setCategory}
            placeholder={
              categoriesLoading ? 'Loading categories...' : 'Select category'
            }
            error={categoriesError ?? undefined}
            containerStyle={styles.dropdownSpacing}
            rightIcon={
              <VectorIcon
                type="Feather"
                name="chevron-down"
                size={wp(4.8)}
                color={COLORS.darkText}
              />
            }
          />

          <FloatingLabelInput
            label="Amount (rupees) *"
            value={amount}
            onChangeText={setAmount}
            prefix="₹"
            placeholder="Enter amount"
            keyboardType="numeric"
            containerStyle={styles.fieldSpacing}
          />

          <FloatingLabelInput
            label="Paid to *"
            value={paidTo}
            onChangeText={setPaidTo}
            placeholder="Search vendor, staff or enter name"
            rightIcon={
              <VectorIcon
                type="Feather"
                name="search"
                size={wp(4.6)}
                color={COLORS.darkText}
              />
            }
            containerStyle={styles.fieldSpacing}
          />

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => setShowDatePicker(true)}
          >
            <View pointerEvents="none">
              <FloatingLabelInput
                label="Bill date *"
                value={billDate}
                onChangeText={() => {}}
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
                  <Text style={styles.iosPickerTitle}>Select bill date</Text>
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

          <InvoiceUploadBox
            fileName={invoiceFileName}
            onPress={handleAttachInvoice}
            containerStyle={styles.sectionSpacing}
          />

          <SelectableOptionGrid
            title="Payment Mode"
            required
            options={PAYMENT_MODES}
            selectedId={paymentMode}
            onSelect={setPaymentMode}
            containerStyle={styles.sectionSpacing}
          />

          <FloatingLabelInput
            label="Note (optional)"
            value={note}
            onChangeText={setNote}
            placeholder="Add any additional details..."
            multiline
            containerStyle={styles.sectionSpacing}
          />
        </ScrollView>

        <View style={[styles.footerContainer]}>
          <SubmitButton
            title="Submit for approval"
            onPress={handleSubmit}
            loading={addingExpense}
          />
        </View>
      </KeyboardAvoidingView>

      <ImagePickerModal
        visible={imagePickerVisible}
        onClose={() => setImagePickerVisible(false)}
        onImagePicked={setInvoiceImage}
        onRemoveImage={() => setInvoiceImage(null)}
        hasImage={Boolean(invoiceImage?.uri)}
        title="Upload Invoice"
        cameraOptions={{ cameraType: 'back' }}
      />
    </SafeAreaView>
  );
};

export default AddExpenseScreen;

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
  dropdownSpacing: {
    marginTop: hp(2.2),
    marginBottom: 0,
  },
  fieldSpacing: {
    marginTop: hp(2),
  },
  sectionSpacing: {
    marginTop: hp(2.4),
  },
  footerContainer: {
    paddingHorizontal: wp(5),
    paddingTop: hp(0.5),
    backgroundColor: COLORS.white,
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
