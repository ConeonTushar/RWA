import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { FloatingLabelInput } from '../../components/complaints';
import {
  CustomDropdown,
  SubmitButton,
  VectorIcon,
} from '../../components/elements';
import {
  MoneyDetailHeader,
  SelectableGridOption,
  SelectableOptionGrid,
  SelectedFlatSummary,
} from '../../components/money';
import { SCREENPARAMS } from '../../navigations/types';
import { ADD_CHARGE_OR_WAIVER_SCREEN } from '../../navigations/url';
import { useAppDispatch, useAppSelector } from '../../stores/hooks';
import { COLORS } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import {
  selectChargeWaiverReasons,
  selectChargeWaiverReasonsError,
  selectChargeWaiverReasonsLoading,
  selectCreatingAdjustment,
} from './Services/MoneySelectors';
import {
  createFinancialAdjustment,
  fetchChargeWaiverReasons,
} from './Services/MoneySlices';

const AddChargeOrWaiverScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<SCREENPARAMS>>();
  const route =
    useRoute<RouteProp<SCREENPARAMS, typeof ADD_CHARGE_OR_WAIVER_SCREEN>>();
  const flat = route.params?.flat;

  const rawFlat = flat?.flatNumber || '';
  const flatNumber = rawFlat.startsWith('Flat ') ? rawFlat : `Flat ${rawFlat}`;
  const residentName = flat?.residentName || '';
  const outstandingAmount = flat?.amountDue || '';

  const dispatch = useAppDispatch();
  const chargeWaiverReasons = useAppSelector(selectChargeWaiverReasons);
  const reasonsLoading = useAppSelector(selectChargeWaiverReasonsLoading);
  const reasonsError = useAppSelector(selectChargeWaiverReasonsError);
  const creatingAdjustment = useAppSelector(selectCreatingAdjustment);

  const [entryType, setEntryType] = useState<string>('charge');
  const [reason, setReason] = useState<string | number | null>(null);
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');

  const handleAmountChange = (text: string) => {
    const cleaned = text.replace(/[^0-9.]/g, '');
    if (cleaned.length > 1 && cleaned.startsWith('0') && cleaned[1] !== '.') {
      setAmount(cleaned.replace(/^0+/, '') || '0');
      return;
    }
    setAmount(cleaned);
  };

  useEffect(() => {
    dispatch(fetchChargeWaiverReasons());
  }, [dispatch]);

  const entryTypes: SelectableGridOption[] = useMemo(
    () =>
      (chargeWaiverReasons?.availableTypes ?? []).map(item => ({
        id: String(item.id),
        label: item.name,
      })),
    [chargeWaiverReasons?.availableTypes],
  );

  useEffect(() => {
    if (
      entryTypes.length > 0 &&
      !entryTypes.some(item => item.id === entryType)
    ) {
      setEntryType(entryTypes[0].id);
    }
  }, [entryTypes, entryType]);

  const reasonOptions = useMemo(() => {
    if (entryType === 'waiver') {
      return chargeWaiverReasons?.waiverReasons ?? [];
    }
    return chargeWaiverReasons?.chargeReasons ?? [];
  }, [
    chargeWaiverReasons?.chargeReasons,
    chargeWaiverReasons?.waiverReasons,
    entryType,
  ]);

  const handleEntryTypeChange = (type: string) => {
    setEntryType(type);
    setReason(null);
  };

  const handleSubmit = async () => {
    if (creatingAdjustment) return;

    if (!reason) {
      Alert.alert('Missing reason', 'Please select a reason.');
      return;
    }

    const numericAmount = Number(amount.replace(/,/g, '').trim());
    if (!amount.trim() || Number.isNaN(numericAmount) || numericAmount <= 0) {
      Alert.alert('Invalid amount', 'Please enter a valid amount.');
      return;
    }

    const flatId = Number(flat?.id);
    if (!flat?.id || Number.isNaN(flatId)) {
      Alert.alert('Missing flat', 'Unable to identify the selected flat.');
      return;
    }

    try {
      await dispatch(
        createFinancialAdjustment({
          flatId,
          type: entryType,
          reason: String(reason),
          amount: numericAmount,
          note: note.trim(),
        }),
      ).unwrap();

      const actionLabel =
        entryType === 'charge' ? 'Charge added' : 'Waiver applied';
      Alert.alert(
        actionLabel,
        `${actionLabel} of ₹${amount} for ${flatNumber}.`,
        [{ text: 'OK', onPress: () => navigation.goBack() }],
      );
    } catch (error: any) {
      Alert.alert(
        'Failed to save',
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
            title="Add charge or waiver"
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

          <SelectableOptionGrid
            title="Type"
            required
            options={entryTypes}
            selectedId={entryType}
            onSelect={handleEntryTypeChange}
            containerStyle={styles.typeSpacing}
          />

          <CustomDropdown
            label="Reason"
            required
            data={reasonOptions}
            value={reason}
            onChange={setReason}
            placeholder={
              reasonsLoading ? 'Loading reasons...' : 'Select reason'
            }
            error={reasonsError ?? undefined}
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
            label="Amount *"
            value={amount}
            onChangeText={handleAmountChange}
            placeholder="0"
            prefix="₹"
            keyboardType="numeric"
            containerStyle={styles.fieldSpacing}
          />

          <FloatingLabelInput
            label="Note"
            value={note}
            onChangeText={setNote}
            placeholder="Add a note"
            multiline
            containerStyle={styles.fieldSpacing}
          />

          <SubmitButton
            title="Submit"
            onPress={handleSubmit}
            loading={creatingAdjustment}
            containerStyle={styles.submitSpacing}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default AddChargeOrWaiverScreen;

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
  typeSpacing: {
    marginTop: hp(2.4),
  },
  dropdownSpacing: {
    marginTop: hp(2.4),
    marginBottom: 0,
  },
  fieldSpacing: {
    marginTop: hp(2.2),
  },
  submitSpacing: {
    marginTop: hp(2.4),
  },
});
