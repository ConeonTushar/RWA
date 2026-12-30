import React, { useEffect } from 'react';
import {
  ActivityIndicator,
  Alert,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
  Platform,
} from 'react-native';
import moment from 'moment';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SubmitButton } from '../../components/elements';
import { DashedDivider, MoneyDetailHeader } from '../../components/money';
import { SCREENPARAMS } from '../../navigations/types';
import {
  BILL_PREVIEW_SCREEN,
  CREATE_BILL_SCREEN,
} from '../../navigations/url';
import { useAppDispatch, useAppSelector } from '../../stores/hooks';
import { showToast } from '../../services/helper';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import {
  selectBillRuleDetail,
  selectBillRuleDetailLoading,
  selectCreatingBillRule,
  selectDeletingBillRule,
} from './Services/MoneySelectors';
import {
  createBillRule,
  deleteBillRule,
  fetchBillRuleDetail,
  fetchBillRules,
} from './Services/MoneySlices';

interface DetailRowProps {
  label: string;
  value: string;
}

const DetailRow: React.FC<DetailRowProps> = ({ label, value }) => (
  <View style={styles.detailRow}>
    <Text style={styles.detailLabel}>{label}</Text>
    <Text style={styles.detailValue}>{value}</Text>
  </View>
);

const formatDisplayDate = (value?: string | null, fallback = '—') => {
  if (!value) {
    return fallback;
  }
  const parsed = moment(value, [
    'DD/MM/YYYY',
    'YYYY-MM-DD',
    'DD MMMM YYYY',
    moment.ISO_8601,
  ]);
  return parsed.isValid() ? parsed.format('DD MMMM YYYY') : value;
};

const formatDisplayLabel = (value?: string | null, fallback = '—') => {
  if (!value) {
    return fallback;
  }
  return value
    .replace(/_/g, ' ')
    .replace(/\b\w/g, char => char.toUpperCase());
};

const BillPreviewScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<SCREENPARAMS>>();
  const route =
    useRoute<RouteProp<SCREENPARAMS, typeof BILL_PREVIEW_SCREEN>>();
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();

  const params = route.params;
  const billRuleId = params?.billRuleId;
  const billRuleDetail = useAppSelector(selectBillRuleDetail);
  const detailLoading = useAppSelector(selectBillRuleDetailLoading);
  const creatingBillRule = useAppSelector(selectCreatingBillRule);
  const deletingBillRule = useAppSelector(selectDeletingBillRule);

  useEffect(() => {
    if (billRuleId) {
      dispatch(fetchBillRuleDetail(billRuleId));
    }
  }, [dispatch, billRuleId]);

  const activeRule = billRuleId ? billRuleDetail : null;
  const details = activeRule?.billingDetails;
  const recurring = activeRule?.recurringSettings;

  const billTitle = activeRule?.billTitle || params?.billTitle || 'Monthly Maintenance';
  const billType =
    activeRule?.billTypeLabel ||
    (activeRule?.billType
      ? formatDisplayLabel(activeRule.billType)
      : params?.billType || 'Maintenance');
  const amount =
    activeRule?.amount !== undefined
      ? Number(activeRule.amount).toLocaleString('en-IN')
      : params?.amount || '3,000';
  const billingScope =
    activeRule?.scopeLabel ||
    (activeRule?.billingScope
      ? formatDisplayLabel(activeRule.billingScope)
      : params?.billingScope || 'Entire Society');
  const block = activeRule?.blockName || params?.block;
  const flatNumber =
    activeRule?.flatNumber ||
    (activeRule?.flatMappingId ? String(activeRule.flatMappingId) : undefined) ||
    params?.flatNumber;
  const description =
    details?.description ||
    activeRule?.description ||
    params?.description ||
    'Monthly maintenance charges for December 2026';

  const scopeDisplay =
    activeRule?.scopeLabel ||
    ((billingScope.toLowerCase() === 'individual' ||
      activeRule?.billingScope === 'individual') &&
    (block || flatNumber)
      ? [block, flatNumber ? `Flat ${flatNumber}` : null]
          .filter(Boolean)
          .join(' · ')
      : (billingScope.toLowerCase() === 'block' ||
            billingScope === 'Select Block') &&
          block
        ? block
        : billingScope);

  const rawBillDate = details?.billDate ?? activeRule?.billDate;
  const rawDueDate = details?.dueDate ?? activeRule?.dueDate;
  const rawGraceDays = details?.gracePeriodDays ?? activeRule?.gracePeriodDays;
  const rawLateFeeType = details?.lateFeeType ?? activeRule?.lateFeeType;
  const rawLateFeeAmount =
    details?.lateFeeAmount ?? activeRule?.lateFeeAmount;

  const billDateDisplay = rawBillDate
    ? formatDisplayDate(rawBillDate)
    : params?.billDate || '01 December 2026';
  const dueDateDisplay = rawDueDate
    ? formatDisplayDate(rawDueDate)
    : params?.dueDate || '10 December 2026';
  const graceDaysValue =
    details?.gracePeriodLabel ||
    (rawGraceDays !== undefined && rawGraceDays !== null
      ? `${rawGraceDays} ${rawGraceDays === 1 ? 'Day' : 'Days'}`
      : params?.gracePeriod || '5 Days');
  const lateFeeTypeDisplay = rawLateFeeType
    ? formatDisplayLabel(rawLateFeeType)
    : params?.lateFeeType || 'Per Day Charge';
  const lateFeeAmountDisplay =
    details?.lateFeeAmountLabel ||
    (rawLateFeeAmount !== undefined && rawLateFeeAmount !== null
      ? `₹${Number(rawLateFeeAmount).toLocaleString('en-IN')}`
      : params?.lateFeeAmount || '₹50');
  const lateFeeStartsDisplay =
    details?.lateFeeStarts ||
    (rawDueDate && rawGraceDays !== undefined && rawGraceDays !== null
      ? moment(rawDueDate, [
          'DD/MM/YYYY',
          'YYYY-MM-DD',
          'DD MMMM YYYY',
          moment.ISO_8601,
        ])
          .add(rawGraceDays + 1, 'days')
          .format('DD MMMM YYYY')
      : params?.lateFeeStarts || '16 December 2026');
  const repeatBillDisplay =
    recurring?.repeatBill ||
    (recurring?.isRecurring !== undefined
      ? recurring.isRecurring
        ? 'Yes'
        : 'No'
      : activeRule?.isRecurring !== undefined
        ? activeRule.isRecurring
          ? 'Yes'
          : 'No'
        : params?.repeatBill || 'Yes');
  const repeatFrequencyDisplay =
    recurring?.repeatFrequency ||
    (activeRule?.repeatFrequency
      ? formatDisplayLabel(activeRule.repeatFrequency)
      : params?.repeatFrequency || 'Every Month');
  const repeatUntilDisplay =
    recurring?.repeatUntil ||
    (activeRule?.repeatUntilType
      ? formatDisplayLabel(activeRule.repeatUntilType)
      : params?.repeatUntil || 'Until Cancelled');

  const handlePublishBill = async () => {
    if (!params?.billRulePayload) {
      navigation.goBack();
      return;
    }

    try {
      const result = await dispatch(
        createBillRule(params.billRulePayload),
      ).unwrap();
      dispatch(fetchBillRules({ page: 1, limit: 20 }));
      showToast({
        type: 'success',
        title: result?.message || 'Bill rule created successfully',
      });
      navigation.pop(2);
    } catch (err: any) {
      showToast({
        type: 'error',
        title:
          typeof err === 'string'
            ? err
            : 'Failed to publish bill. Please try again.',
      });
    }
  };

  const handleEditBill = () => {
    if (billRuleId && activeRule) {
      navigation.navigate(CREATE_BILL_SCREEN, { billRule: activeRule });
      return;
    }
    navigation.goBack();
  };

  const handleDeleteBill = () => {
    if (!billRuleId) {
      return;
    }
    Alert.alert(
      'Delete Bill Rule',
      `Are you sure you want to delete "${billTitle}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const result = await dispatch(
                deleteBillRule(billRuleId),
              ).unwrap();
              showToast({
                type: 'success',
                title: result?.message || 'Bill rule deleted successfully',
              });
              navigation.goBack();
            } catch (err: any) {
              showToast({
                type: 'error',
                title:
                  typeof err === 'string'
                    ? err
                    : 'Failed to delete bill rule. Please try again.',
              });
            }
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.headerWrapper}>
        <MoneyDetailHeader
          title={billRuleId ? 'Bill Details' : 'Bill Preview'}
          onBackPress={() => navigation.goBack()}
        />
      </View>

      {detailLoading && billRuleId ? (
        <View style={styles.loaderWrapper}>
          <ActivityIndicator size="small" color={COLORS.greenPrimary} />
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: Math.max(insets.bottom, hp(3)) },
          ]}
        >
        {/* Top Summary */}
        <View style={styles.summaryRow}>
          <View style={styles.summaryLeft}>
            <Text style={styles.billTitleText}>{billTitle}</Text>
            <Text style={styles.amountText}>₹{amount}</Text>
            <Text style={styles.scopeText}>{scopeDisplay}</Text>
          </View>

          <View style={styles.typeBadge}>
            <Text style={styles.typeBadgeText}>{billType}</Text>
          </View>
        </View>

        <DashedDivider style={styles.dividerSpacing} />

        {/* Billing Details */}
        <Text style={styles.sectionTitle}>BILLING DETAILS</Text>
        <View style={styles.sectionBody}>
          <DetailRow label="Bill Date" value={billDateDisplay} />
          <DetailRow label="Due Date" value={dueDateDisplay} />
          <DetailRow label="Grace Period" value={graceDaysValue} />
          <DetailRow label="Late Fee Type" value={lateFeeTypeDisplay} />
          <DetailRow label="Late Fee Amount" value={lateFeeAmountDisplay} />
          <DetailRow label="Late Fee Starts" value={lateFeeStartsDisplay} />
          <DetailRow label="Description" value={description} />
        </View>

        <DashedDivider style={styles.dividerSpacing} />

        {/* Recurring Settings */}
        <Text style={styles.sectionTitle}>RECURRING SETTINGS</Text>
        <View style={styles.sectionBody}>
          <DetailRow label="Repeat Bill" value={repeatBillDisplay} />
          <DetailRow
            label="Repeat Frequency"
            value={repeatFrequencyDisplay}
          />
          <DetailRow label="Repeat Until" value={repeatUntilDisplay} />
        </View>

        {/* Action Buttons */}
        <View style={styles.buttonGroup}>
          {!billRuleId && (
            <SubmitButton
              title="Publish Bill"
              loading={creatingBillRule}
              onPress={handlePublishBill}
              containerStyle={styles.publishBtnContainer}
            />
          )}
          <SubmitButton
            title="Edit Bill"
            variant={billRuleId ? 'primary' : 'outline'}
            onPress={handleEditBill}
            containerStyle={styles.editBtnContainer}
          />
          {Boolean(billRuleId) && (
            <SubmitButton
              title="Delete Bill"
              variant="outline"
              loading={deletingBillRule}
              onPress={handleDeleteBill}
              containerStyle={styles.deleteBtnContainer}
            />
          )}
        </View>
      </ScrollView>
      )}
    </SafeAreaView>
  );
};

export default BillPreviewScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  headerWrapper: {
    paddingHorizontal: wp(4),
    paddingTop: Platform.OS === 'ios' ? hp(0.5) : 0,
  },
  scrollContent: {
    paddingHorizontal: wp(5),
    paddingTop: hp(1.5),
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  summaryLeft: {
    flex: 1,
    paddingRight: wp(3),
  },
  billTitleText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
  },
  amountText: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.h3,
    color: COLORS.darkText,
    marginTop: hp(0.6),
  },
  scopeText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
    marginTop: hp(0.4),
  },
  typeBadge: {
    paddingHorizontal: wp(3.5),
    paddingVertical: hp(0.6),
    borderRadius: wp(5),
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    backgroundColor: COLORS.white,
  },
  typeBadgeText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
  },
  dividerSpacing: {
    marginVertical: hp(2.4),
  },
  sectionTitle: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.darkText,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: hp(1.5),
  },
  sectionBody: {
    gap: hp(1.5),
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  detailLabel: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
    flex: 0.45,
  },
  detailValue: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.darkText,
    flex: 0.55,
    textAlign: 'right',
    lineHeight: hp(2.3),
  },
  buttonGroup: {
    marginTop: hp(3.5),
  },
  publishBtnContainer: {
    paddingTop: 0,
  },
  editBtnContainer: {
    paddingTop: hp(1.2),
  },
  deleteBtnContainer: {
    paddingTop: hp(1.2),
  },
  loaderWrapper: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
