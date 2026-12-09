import React, { useCallback, useEffect, useMemo } from 'react';
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
  DashedDivider,
  FlatLedgerSummaryCard,
  FlatPaymentStatus,
  LedgerActionRow,
  LedgerActionsCard,
  MoneyDetailHeader,
  MonthlyLedgerEntry,
  MonthlyLedgerItem,
} from '../../components/money';
import { SCREENPARAMS } from '../../navigations/types';
import {
  ADD_CHARGE_OR_WAIVER_SCREEN,
  FLAT_LEDGER_SCREEN,
  RECORD_PAYMENT_SCREEN,
} from '../../navigations/url';
import { useAppDispatch, useAppSelector } from '../../stores/hooks';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import {
  selectFlatLedger,
  selectFlatLedgerError,
  selectFlatLedgerLoading,
  selectFlatLedgerLoadingMore,
} from './Services/MoneySelectors';
import { clearFlatLedger, fetchFlatLedger } from './Services/MoneySlices';

const PAGE_LIMIT = 10;

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const formatBillingMonth = (
  billingMonth?: string,
  fallback?: string,
): string => {
  if (!billingMonth) return fallback || '';
  const parts = billingMonth.split('-');
  if (parts.length >= 2) {
    const year = parts[0];
    const monthIndex = parseInt(parts[1], 10) - 1;
    if (monthIndex >= 0 && monthIndex < 12) {
      return `${MONTH_NAMES[monthIndex]} ${year}`;
    }
  }
  return fallback || billingMonth;
};

const normalizeLedgerStatus = (status?: string): FlatPaymentStatus => {
  const normalized = (status || '').toLowerCase().trim();
  if (normalized === 'paid') return 'Paid';
  if (
    normalized === 'part_paid' ||
    normalized === 'part paid' ||
    normalized === 'part-paid' ||
    normalized === 'partial'
  ) {
    return 'Part paid';
  }
  if (normalized === 'overdue') return 'Overdue';
  return 'Due';
};

const FlatLedgerScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<SCREENPARAMS>>();
  const route = useRoute<RouteProp<SCREENPARAMS, typeof FLAT_LEDGER_SCREEN>>();
  const flat = route.params?.flat;
  const dispatch = useAppDispatch();

  const flatLedger = useAppSelector(selectFlatLedger);
  const loading = useAppSelector(selectFlatLedgerLoading);
  const loadingMore = useAppSelector(selectFlatLedgerLoadingMore);
  const error = useAppSelector(selectFlatLedgerError);

  const flatId = flat?.id;
  const currentYear = new Date().getFullYear();
  const fromMonth = `${currentYear}-01`;
  const toMonth = `${currentYear}-12`;

  const loadLedger = useCallback(
    (page = 1) => {
      if (!flatId) return;
      dispatch(
        fetchFlatLedger({
          flatId,
          fromMonth,
          toMonth,
          page,
          limit: PAGE_LIMIT,
        }),
      );
    },
    [dispatch, flatId, fromMonth, toMonth],
  );

  useEffect(() => {
    loadLedger(1);
    return () => {
      dispatch(clearFlatLedger());
    };
  }, [dispatch, loadLedger]);

  const flatNumber = flatLedger?.flatNumber || flat?.flatNumber || '—';
  const residentName = flat?.residentName || 'Resident';
  const status: FlatPaymentStatus = useMemo(() => {
    if (flatLedger?.summary) {
      if (flatLedger.summary.totalDue <= 0) return 'Paid';
      if (flatLedger.summary.totalPaid > 0) return 'Part paid';
    }
    return flat?.status || 'Due';
  }, [flatLedger, flat?.status]);

  const outstandingBalance = flatLedger?.summary
    ? `₹${(flatLedger.summary.totalDue ?? 0).toLocaleString('en-IN')}`
    : flat?.amountDue || '₹0';

  const ledgerEntries: MonthlyLedgerEntry[] = useMemo(() => {
    if (!flatLedger?.transactions) return [];
    return flatLedger.transactions.map(tx => ({
      id: String(tx.billId),
      month: formatBillingMonth(tx.billingMonth, tx.billTitle),
      status: normalizeLedgerStatus(tx.status),
      maintenanceCharge: `₹${(tx.totalAmount ?? 0).toLocaleString('en-IN')}`,
      paymentReceived: `- ₹${(tx.paidAmount ?? 0).toLocaleString('en-IN')}`,
      balanceLabel: tx.billTitle ? `${tx.billTitle} (${tx.billNo})` : tx.billNo,
      balanceAmount: `₹${(tx.dueAmount ?? 0).toLocaleString('en-IN')}`,
    }));
  }, [flatLedger?.transactions]);

  const hasMorePages = Boolean(
    flatLedger?.pagination &&
      flatLedger.pagination.page < flatLedger.pagination.totalPages,
  );

  const ledgerActions: LedgerActionRow[] = [
    {
      id: 'record_payment',
      title: 'Record payment',
      subtitle: 'For Treasurer',
      onPress: () => navigation.navigate(RECORD_PAYMENT_SCREEN, { flat }),
    },
    {
      id: 'add_charge_waiver',
      title: 'Add charge or waiver',
      onPress: () => navigation.navigate(ADD_CHARGE_OR_WAIVER_SCREEN, { flat }),
    },
    {
      id: 'send_statement',
      title: 'Send statement',
      onPress: () =>
        Alert.alert(
          'Send statement',
          `Statement sent to ${residentName} (${flatNumber}).`,
        ),
    },
  ];

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.headerWrapper}>
        <MoneyDetailHeader
          title="Flat ledger"
          onBackPress={() => navigation.goBack()}
        />
      </View>

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={loading && Boolean(flatLedger)}
            onRefresh={() => loadLedger(1)}
          />
        }
      >
        <FlatLedgerSummaryCard
          flatNumber={flatNumber}
          residentName={residentName}
          status={status}
          outstandingBalance={outstandingBalance}
        />

        {/* Monthly Ledger Section Header */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>MONTHLY LEDGER</Text>
          {hasMorePages ? (
            <TouchableOpacity
              activeOpacity={0.7}
              disabled={loadingMore}
              onPress={() => loadLedger((flatLedger?.pagination.page ?? 1) + 1)}
            >
              <Text style={styles.viewAllText}>
                {loadingMore ? 'loading...' : 'load more'}
              </Text>
            </TouchableOpacity>
          ) : (
            <Text style={styles.viewAllText}>
              {flatLedger?.pagination
                ? `${flatLedger.pagination.totalRecords} records`
                : ''}
            </Text>
          )}
        </View>

        {Boolean(error) && <Text style={styles.errorText}>{error}</Text>}

        {/* Monthly Entries */}
        {loading && !flatLedger ? (
          <View style={styles.loaderContainer}>
            <ActivityIndicator size="small" color={COLORS.greenPrimary} />
          </View>
        ) : ledgerEntries.length > 0 ? (
          ledgerEntries.map(entry => (
            <MonthlyLedgerItem key={entry.id} entry={entry} showDivider />
          ))
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No ledger transactions found.</Text>
          </View>
        )}

        {/* Running Balance Row */}
        <View style={styles.runningBalanceRow}>
          <Text style={styles.runningBalanceLabel}>Running balance</Text>
          <Text style={styles.runningBalanceValue}>{outstandingBalance}</Text>
        </View>

        <DashedDivider />
      </ScrollView>

      {/* Bottom Actions Card */}
      <View style={styles.footerContainer}>
        <LedgerActionsCard actions={ledgerActions} />
      </View>
    </SafeAreaView>
  );
};

export default FlatLedgerScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  headerWrapper: {
    paddingHorizontal: wp(5),
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: wp(5),
    paddingBottom: hp(2),
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: hp(2.4),
    marginBottom: hp(0.4),
  },
  sectionTitle: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.darkText,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  viewAllText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.textSecondary,
  },
  runningBalanceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: hp(2.2),
  },
  runningBalanceLabel: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
  },
  runningBalanceValue: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.badgeUrgentText,
  },
  footerContainer: {
    paddingHorizontal: wp(5),
    paddingTop: hp(1),
    paddingBottom: hp(2),
    backgroundColor: COLORS.white,
  },
  loaderContainer: {
    paddingVertical: hp(4),
    alignItems: 'center',
  },
  emptyState: {
    paddingVertical: hp(3),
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
});
