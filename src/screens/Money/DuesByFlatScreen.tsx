import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  RefreshControl,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
  FlatDueCard,
  FlatDueItem,
  FlatPaymentStatus,
  MoneyDetailHeader,
  MoneyFilterChips,
  MoneySearchBar,
} from '../../components/money';
import { SCREENPARAMS } from '../../navigations/types';
import {
  FLAT_LEDGER_SCREEN,
  SEND_REMINDERS_SCREEN,
} from '../../navigations/url';
import { useAppDispatch, useAppSelector } from '../../stores/hooks';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import {
  selectDuesError,
  selectDuesFlats,
  selectDuesLoading,
  selectDuesLoadingMore,
  selectDuesPagination,
  selectFinancialOverview,
} from './Services/MoneySelectors';
import { fetchDuesByFlat } from './Services/MoneySlices';

const FILTER_OPTIONS = ['All', 'Paid', 'Part paid', 'Due', 'Overdue'];
const PAGE_LIMIT = 10;

const STATUS_PARAM_MAP: Record<string, string> = {
  All: 'all',
  Paid: 'paid',
  'Part paid': 'part_paid',
  Due: 'due',
  Overdue: 'overdue',
};

const deriveFlatStatus = (
  item: {
    status?: string;
    overdueAmount: number;
    pendingAmount: number;
    collectedAmount: number;
  },
): FlatPaymentStatus => {
  if (item.status) {
    const normalized = item.status.toLowerCase().trim();
    if (normalized === 'paid') return 'Paid';
    if (
      normalized === 'part_paid' ||
      normalized === 'part paid' ||
      normalized === 'part-paid'
    ) {
      return 'Part paid';
    }
    if (normalized === 'overdue') return 'Overdue';
    if (normalized === 'due') return 'Due';
  }
  if (item.overdueAmount > 0) return 'Overdue';
  if (item.pendingAmount <= 0) return 'Paid';
  if (item.collectedAmount > 0) return 'Part paid';
  return 'Due';
};

const formatDueDateLabel = (isoDate?: string): string => {
  if (!isoDate) return '';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const getDefaultReportingPeriod = (): string => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
};

const DuesByFlatScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<SCREENPARAMS>>();
  const dispatch = useAppDispatch();
  const overview = useAppSelector(selectFinancialOverview);
  const duesFlats = useAppSelector(selectDuesFlats);
  const duesPagination = useAppSelector(selectDuesPagination);
  const duesLoading = useAppSelector(selectDuesLoading);
  const duesLoadingMore = useAppSelector(selectDuesLoadingMore);
  const duesError = useAppSelector(selectDuesError);

  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');

  const reportingPeriod =
    overview?.reportingPeriod || getDefaultReportingPeriod();

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery.trim());
    }, 350);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const loadDues = useCallback(
    (page = 1) => {
      dispatch(
        fetchDuesByFlat({
          search: debouncedSearch || undefined,
          status: STATUS_PARAM_MAP[activeFilter],
          reportingPeriod,
          page,
          limit: PAGE_LIMIT,
        }),
      );
    },
    [dispatch, debouncedSearch, activeFilter, reportingPeriod],
  );

  useEffect(() => {
    loadDues(1);
  }, [loadDues]);

  const mappedFlats: FlatDueItem[] = useMemo(
    () =>
      duesFlats.map((flat, index) => {
        const mappedStatus = deriveFlatStatus(flat);
        const dueDateText = formatDueDateLabel(flat.latestDueDate);
        const billsLabel = `${flat.totalBills} ${
          flat.totalBills === 1 ? 'bill' : 'bills'
        }`;
        const paidLabel = `Paid ₹${(flat.collectedAmount ?? 0).toLocaleString('en-IN')} / ₹${(flat.totalAmount ?? 0).toLocaleString('en-IN')}`;
        const displayAmount = flat.outstandingAmount ?? flat.pendingAmount ?? 0;
        return {
          id:
            flat.flatId != null
              ? String(flat.flatId)
              : `${flat.flatName || flat.flatNumber || 'flat'}-${index}`,
          flatNumber:
            flat.flatName ||
            flat.flatNumber ||
            (flat.flatId != null ? `Flat #${flat.flatId}` : ''),
          residentName:
            flat.residentName ||
            flat.memberName ||
            `${billsLabel} • ${paidLabel}`,
          status: mappedStatus,
          statusBackgroundColor: flat.statusBackgroundColor,
          statusTextColor: flat.statusTextColor,
          amountDue: `₹${displayAmount.toLocaleString('en-IN')}`,
          outstandingLabel:
            flat.outstandingLabel ||
            (dueDateText ? `Due date: ${dueDateText}` : billsLabel),
          outstandingLabelTextColor: flat.outstandingLabelTextColor,
          isOverdue: mappedStatus === 'Overdue',
        };
      }),
    [duesFlats],
  );

  const totalRecords = duesPagination?.totalRecords ?? mappedFlats.length;
  const overdueCount = useMemo(
    () => mappedFlats.filter(item => item.isOverdue).length,
    [mappedFlats],
  );

  const handleLoadMore = useCallback(() => {
    if (
      duesPagination &&
      duesPagination.page < duesPagination.totalPages &&
      !duesLoading &&
      !duesLoadingMore
    ) {
      loadDues(duesPagination.page + 1);
    }
  }, [duesPagination, duesLoading, duesLoadingMore, loadDues]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <MoneyDetailHeader
          title="Dues by flat"
          onBackPress={() => navigation.goBack()}
        />

        <MoneySearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          onFilterPress={() =>
            Alert.alert('Filter', 'Additional block & wing filters.')
          }
          containerStyle={styles.searchSpacing}
        />

        <MoneyFilterChips
          options={FILTER_OPTIONS}
          activeOption={activeFilter}
          onSelectOption={setActiveFilter}
          containerStyle={styles.chipsSpacing}
        />

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>FLAT RECORDS</Text>
          <Text style={styles.sectionCount}>{`${totalRecords} Flats`}</Text>
        </View>

        {Boolean(duesError) && (
          <Text style={styles.errorText}>{duesError}</Text>
        )}

        {duesLoading && mappedFlats.length === 0 ? (
          <View style={styles.loaderContainer}>
            <ActivityIndicator size="small" color={COLORS.greenPrimary} />
          </View>
        ) : (
          <FlatList
            data={mappedFlats}
            keyExtractor={item => item.id}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
            refreshControl={
              <RefreshControl
                refreshing={duesLoading && mappedFlats.length > 0}
                onRefresh={() => loadDues(1)}
              />
            }
            onEndReached={handleLoadMore}
            onEndReachedThreshold={0.4}
            renderItem={({ item, index }) => (
              <FlatDueCard
                item={item}
                showDivider={index < mappedFlats.length - 1}
                onPress={() =>
                  navigation.navigate(FLAT_LEDGER_SCREEN, { flat: item })
                }
              />
            )}
            ListFooterComponent={
              duesLoadingMore ? (
                <View style={styles.footerLoader}>
                  <ActivityIndicator size="small" color={COLORS.greenPrimary} />
                </View>
              ) : undefined
            }
            ListEmptyComponent={
              <View style={styles.emptyState}>
                <Text style={styles.emptyText}>No matching flat records.</Text>
              </View>
            }
          />
        )}

        {/* Bottom Outlined Action Button */}
        <View style={styles.footerContainer}>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() =>
              navigation.navigate(SEND_REMINDERS_SCREEN, {
                selectedCount: mappedFlats.length,
                overdueCount,
                flatIds: duesFlats
                  .map(f => Number(f.flatId))
                  .filter(id => !Number.isNaN(id)),
              })
            }
            style={styles.reminderBtn}
          >
            <Text style={styles.reminderBtnText}>Send reminders</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

export default DuesByFlatScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  container: {
    flex: 1,
    paddingHorizontal: wp(5),
  },
  searchSpacing: {
    marginTop: hp(1.2),
  },
  chipsSpacing: {
    marginTop: hp(1.6),
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: hp(2.4),
    marginBottom: hp(0.6),
  },
  sectionTitle: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.darkText,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  sectionCount: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.textSecondary,
  },
  listContent: {
    paddingBottom: hp(2),
  },
  loaderContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerLoader: {
    paddingVertical: hp(1.5),
    alignItems: 'center',
  },
  errorText: {
    marginTop: hp(0.6),
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.tiny,
    color: COLORS.red,
  },
  emptyState: {
    paddingVertical: hp(6),
    alignItems: 'center',
  },
  emptyText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.textSecondary,
  },
  footerContainer: {
    paddingTop: hp(1),
    paddingBottom: hp(2.5),
    backgroundColor: COLORS.white,
  },
  reminderBtn: {
    width: '100%',
    height: hp(6.2),
    borderRadius: wp(3.5),
    borderWidth: 1,
    borderColor: COLORS.darkText,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reminderBtnText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
  },
});
