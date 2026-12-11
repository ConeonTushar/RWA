import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import moment from 'moment';
import {
  ExpenseRecordCard,
  ExpenseRecordItem,
  ExpenseStatus,
  MoneyDetailHeader,
  MoneyStatItem,
  MoneyStatsGrid,
  ReportingPeriodCard,
} from '../../components/money';
import { SCREENPARAMS } from '../../navigations/types';
import { EXPENSE_APPROVAL_SCREEN } from '../../navigations/url';
import { useAppDispatch, useAppSelector } from '../../stores/hooks';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { formatCurrency, hp, wp } from '../../utils/helper';
import {
  selectExpenseSummary,
  selectExpenseSummaryError,
  selectExpenseSummaryLoading,
} from './Services/MoneySelectors';
import { fetchExpenseSummary } from './Services/MoneySlices';

interface ReportingPeriodOption {
  month: number;
  year: number;
  label: string;
}

const formatCompactAmount = (amount: number): string => {
  if (amount >= 10000000) {
    const cr = amount / 10000000;
    return `${Number.isInteger(cr) ? cr : Number(cr.toFixed(2))}Cr`;
  }
  if (amount >= 100000) {
    const lakhs = amount / 100000;
    return `${Number.isInteger(lakhs) ? lakhs : Number(lakhs.toFixed(2))}L`;
  }
  if (amount >= 1000) {
    const thousands = amount / 1000;
    return `${
      Number.isInteger(thousands) ? thousands : Number(thousands.toFixed(1))
    }K`;
  }
  return formatCurrency(amount);
};

const normalizeExpenseStatus = (status?: string): ExpenseStatus => {
  const normalized = (status || '').toLowerCase().trim();
  if (normalized === 'approved') return 'Approved';
  if (normalized === 'rejected') return 'Rejected';
  return 'Pending';
};

const ExpenseSummaryScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<SCREENPARAMS>>();
  const dispatch = useAppDispatch();

  const expenseSummary = useAppSelector(selectExpenseSummary);
  const loading = useAppSelector(selectExpenseSummaryLoading);
  const error = useAppSelector(selectExpenseSummaryError);

  const periodOptions: ReportingPeriodOption[] = useMemo(() => {
    return Array.from({ length: 12 }, (_, index) => {
      const date = moment().subtract(index, 'months');
      return {
        month: date.month() + 1,
        year: date.year(),
        label: date.format('MMMM YYYY'),
      };
    });
  }, []);

  const [selectedPeriod, setSelectedPeriod] = useState<ReportingPeriodOption>(
    periodOptions[0],
  );
  const [periodModalVisible, setPeriodModalVisible] = useState(false);

  const loadSummary = useCallback(() => {
    dispatch(
      fetchExpenseSummary({
        month: selectedPeriod.month,
        year: selectedPeriod.year,
      }),
    );
  }, [dispatch, selectedPeriod.month, selectedPeriod.year]);

  useEffect(() => {
    loadSummary();
  }, [loadSummary]);

  const stats: MoneyStatItem[] = useMemo(
    () => [
      {
        id: 'this_month',
        label: 'This month',
        value: formatCompactAmount(expenseSummary?.summary?.thisMonth ?? 0),
      },
      {
        id: 'pending',
        label: 'Pending',
        value: formatCompactAmount(expenseSummary?.summary?.pending ?? 0),
      },
    ],
    [expenseSummary?.summary?.pending, expenseSummary?.summary?.thisMonth],
  );

  const expenseRecords: ExpenseRecordItem[] = useMemo(() => {
    if (!expenseSummary?.expenses) return [];
    return expenseSummary.expenses.map(item => ({
      id: String(item.id),
      title: item.title,
      category: item.categoryName,
      billDate:
        item.expenseDateLabel || moment(item.expenseDate).format('DD MMM YYYY'),
      amount: formatCurrency(item.amount),
      status: normalizeExpenseStatus(item.status),
      paidTo: '',
      paymentMode: '',
      submittedBy: '',
    }));
  }, [expenseSummary?.expenses]);

  const displayPeriodLabel =
    expenseSummary?.reportingPeriod?.label || selectedPeriod.label;

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.headerWrapper}>
        <MoneyDetailHeader
          title="Expense summary"
          onBackPress={() => navigation.goBack()}
        />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={loading && Boolean(expenseSummary)}
            onRefresh={loadSummary}
          />
        }
      >
        <ReportingPeriodCard
          selectedPeriod={displayPeriodLabel}
          onPress={() => setPeriodModalVisible(true)}
          containerStyle={styles.periodSpacing}
        />

        <MoneyStatsGrid stats={stats} containerStyle={styles.statsSpacing} />

        <Text style={styles.sectionTitle}>EXPENSE RECORDS</Text>

        {Boolean(error) && <Text style={styles.errorText}>{error}</Text>}

        {loading && !expenseSummary ? (
          <View style={styles.loaderContainer}>
            <ActivityIndicator size="small" color={COLORS.greenPrimary} />
          </View>
        ) : expenseRecords.length > 0 ? (
          expenseRecords.map((item, index) => (
            <ExpenseRecordCard
              key={item.id}
              item={item}
              showDivider={index < expenseRecords.length - 1}
              onPress={() =>
                navigation.navigate(EXPENSE_APPROVAL_SCREEN, { expense: item })
              }
            />
          ))
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No expense records found.</Text>
          </View>
        )}
      </ScrollView>

      <Modal
        visible={periodModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setPeriodModalVisible(false)}
      >
        <TouchableOpacity
          activeOpacity={1}
          onPress={() => setPeriodModalVisible(false)}
          style={styles.modalOverlay}
        >
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>Select reporting period</Text>
            <ScrollView
              style={styles.modalScroll}
              showsVerticalScrollIndicator={false}
            >
              {periodOptions.map(period => {
                const isSelected =
                  period.month === selectedPeriod.month &&
                  period.year === selectedPeriod.year;
                return (
                  <TouchableOpacity
                    key={period.label}
                    activeOpacity={0.75}
                    onPress={() => {
                      setSelectedPeriod(period);
                      setPeriodModalVisible(false);
                    }}
                    style={[
                      styles.periodOption,
                      isSelected && styles.periodOptionSelected,
                    ]}
                  >
                    <Text
                      style={[
                        styles.periodOptionText,
                        isSelected && styles.periodOptionTextSelected,
                      ]}
                    >
                      {period.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
};

export default ExpenseSummaryScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  headerWrapper: {
    paddingHorizontal: wp(5),
  },
  scrollContent: {
    paddingHorizontal: wp(5),
    paddingBottom: hp(4),
  },
  periodSpacing: {
    marginTop: hp(1.2),
  },
  statsSpacing: {
    marginTop: hp(1.8),
  },
  sectionTitle: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.darkText,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginTop: hp(2.8),
    marginBottom: hp(0.6),
  },
  loaderContainer: {
    paddingVertical: hp(4),
    alignItems: 'center',
  },
  emptyState: {
    paddingVertical: hp(4),
    alignItems: 'center',
  },
  emptyText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.textSecondary,
  },
  errorText: {
    marginTop: hp(0.6),
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.tiny,
    color: COLORS.red,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'center',
    paddingHorizontal: wp(6),
  },
  modalSheet: {
    backgroundColor: COLORS.white,
    borderRadius: wp(4),
    padding: wp(5),
    maxHeight: hp(60),
  },
  modalScroll: {
    flexGrow: 0,
  },
  modalTitle: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.l2,
    color: COLORS.darkText,
    marginBottom: hp(1.5),
  },
  periodOption: {
    paddingVertical: hp(1.4),
    paddingHorizontal: wp(3.5),
    borderRadius: wp(2.5),
    marginBottom: hp(0.6),
  },
  periodOptionSelected: {
    backgroundColor: COLORS.approvalChipActiveBg,
  },
  periodOptionText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
  },
  periodOptionTextSelected: {
    fontFamily: FONTS.SEMI_OUTFIT,
    color: COLORS.approvalChipActiveText,
  },
});
