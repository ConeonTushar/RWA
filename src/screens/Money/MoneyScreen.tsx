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
import VectorIcon from '../../components/elements/VectorIcon';
import {
  MoneyHeader,
  MoneyQuickActions,
  MoneyQuickActionItem,
  MoneyStatItem,
  MoneyStatsGrid,
  ReportingPeriodCard,
} from '../../components/money';
import { SCREENPARAMS } from '../../navigations/types';
import {
  ADD_CHARGE_OR_WAIVER_SCREEN,
  ADD_EXPENSE_SCREEN,
  DUES_BY_FLAT_SCREEN,
  NOTIFICATIONS_SCREEN,
  RECORD_PAYMENT_SCREEN,
  REPORTS_SUMMARY_SCREEN,
} from '../../navigations/url';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import { useAppDispatch, useAppSelector } from '../../stores/hooks';
import {
  selectFinancialOverview,
  selectMoneyError,
  selectMoneyLoading,
} from './Services/MoneySelectors';
import { fetchFinancialOverview } from './Services/MoneySlices';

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

const SHORT_MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

const formatMonthYear = (monthIndex: number, year: number): string =>
  `${MONTH_NAMES[monthIndex]} ${year}`;

const formatReportingPeriodParam = (monthIndex: number, year: number): string =>
  `${year}-${String(monthIndex + 1).padStart(2, '0')}`;

const formatCurrency = (amount: number): string => {
  if (amount >= 10000000) {
    const crores = amount / 10000000;
    return `₹${Number.isInteger(crores) ? crores : crores.toFixed(1)}Cr`;
  }
  if (amount >= 100000) {
    const lakhs = amount / 100000;
    return `₹${Number.isInteger(lakhs) ? lakhs : lakhs.toFixed(1)}L`;
  }
  return `₹${amount.toLocaleString('en-IN')}`;
};

const MoneyScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<SCREENPARAMS>>();
  const dispatch = useAppDispatch();
  const overview = useAppSelector(selectFinancialOverview);
  const loading = useAppSelector(selectMoneyLoading);
  const error = useAppSelector(selectMoneyError);

  const initialDate = useMemo(() => new Date(), []);
  const [selectedMonth, setSelectedMonth] = useState<number>(
    initialDate.getMonth(),
  );
  const [selectedYear, setSelectedYear] = useState<number>(
    initialDate.getFullYear(),
  );
  const [pickerYear, setPickerYear] = useState<number>(
    initialDate.getFullYear(),
  );
  const [periodModalVisible, setPeriodModalVisible] = useState(false);

  const selectedPeriod = formatMonthYear(selectedMonth, selectedYear);
  const reportingPeriodParam = formatReportingPeriodParam(
    selectedMonth,
    selectedYear,
  );

  useEffect(() => {
    dispatch(fetchFinancialOverview(reportingPeriodParam));
  }, [dispatch, reportingPeriodParam]);

  const handleRefresh = useCallback(() => {
    dispatch(fetchFinancialOverview(reportingPeriodParam));
  }, [dispatch, reportingPeriodParam]);

  const handleOpenPeriodPicker = () => {
    setPickerYear(selectedYear);
    setPeriodModalVisible(true);
  };

  const handleSelectMonth = (monthIndex: number) => {
    setSelectedMonth(monthIndex);
    setSelectedYear(pickerYear);
    setPeriodModalVisible(false);
  };

  const stats: MoneyStatItem[] = useMemo(
    () => [
      {
        id: 'collected',
        label: 'Collected',
        value: formatCurrency(overview?.collectedAmount ?? 0),
      },
      {
        id: 'pending',
        label: 'Pending',
        value: formatCurrency(overview?.pendingAmount ?? 0),
      },
      {
        id: 'overdue',
        label: 'Overdue bills',
        value: String(overview?.overdueBills ?? 0),
      },
      {
        id: 'collection',
        label: 'Collection rate',
        value: `${overview?.collectionPercentage ?? 0}%`,
      },
    ],
    [overview],
  );

  const quickActions: MoneyQuickActionItem[] = [
    {
      id: 'dues_by_flat',
      title: 'Dues by flat',
      subtitle: 'View flat-wise outstanding amounts',
      onPress: () => navigation.navigate(DUES_BY_FLAT_SCREEN),
    },
    {
      id: 'record_payment',
      title: 'Record payment',
      subtitle: 'Record a received payment',
      onPress: () => navigation.navigate(RECORD_PAYMENT_SCREEN),
    },
    {
      id: 'add_expense',
      title: 'Add expense',
      subtitle: 'Submit an expense entry',
      onPress: () => navigation.navigate(ADD_EXPENSE_SCREEN),
    },
    {
      id: 'add_charge',
      title: 'Add charge or waiver',
      subtitle: 'Add extra dues or waiver',
      onPress: () => navigation.navigate(ADD_CHARGE_OR_WAIVER_SCREEN),
    },
    {
      id: 'reports',
      title: 'Reports',
      subtitle: 'View financial reports',
      onPress: () => navigation.navigate(REPORTS_SUMMARY_SCREEN),
    },
  ];

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={loading && Boolean(overview)}
            onRefresh={handleRefresh}
          />
        }
      >
        <MoneyHeader
          hasUnreadNotification
          onSearchPress={() => navigation.navigate(DUES_BY_FLAT_SCREEN)}
          onNotificationPress={() =>
            navigation.navigate(NOTIFICATIONS_SCREEN)
          }
        />

        <ReportingPeriodCard
          selectedPeriod={selectedPeriod}
          onPress={handleOpenPeriodPicker}
          containerStyle={styles.periodCardSpacing}
        />

        {loading && !overview ? (
          <View style={styles.loaderContainer}>
            <ActivityIndicator size="small" color={COLORS.greenPrimary} />
          </View>
        ) : (
          <MoneyStatsGrid
            stats={stats}
            onPressStat={(item) => {
              if (item.id === 'pending' || item.id === 'overdue') {
                navigation.navigate(DUES_BY_FLAT_SCREEN);
              }
            }}
            containerStyle={styles.statsSpacing}
          />
        )}

        {Boolean(error) && (
          <Text style={styles.errorText}>{error}</Text>
        )}

        <MoneyQuickActions
          actions={quickActions}
          containerStyle={styles.actionsSpacing}
        />
      </ScrollView>

      {/* Reporting period month & year picker modal */}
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
          <TouchableOpacity activeOpacity={1} style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select reporting period</Text>
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => setPeriodModalVisible(false)}
              >
                <VectorIcon
                  type="Feather"
                  name="x"
                  size={wp(5)}
                  color={COLORS.textSecondary}
                />
              </TouchableOpacity>
            </View>

            <View style={styles.yearSelectorRow}>
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => setPickerYear((prev) => prev - 1)}
                style={styles.yearArrowButton}
              >
                <VectorIcon
                  type="Feather"
                  name="chevron-left"
                  size={wp(5)}
                  color={COLORS.darkText}
                />
              </TouchableOpacity>
              <Text style={styles.yearText}>{pickerYear}</Text>
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => setPickerYear((prev) => prev + 1)}
                style={styles.yearArrowButton}
              >
                <VectorIcon
                  type="Feather"
                  name="chevron-right"
                  size={wp(5)}
                  color={COLORS.darkText}
                />
              </TouchableOpacity>
            </View>

            <View style={styles.monthGrid}>
              {SHORT_MONTH_NAMES.map((month, index) => {
                const isSelected =
                  index === selectedMonth && pickerYear === selectedYear;
                return (
                  <TouchableOpacity
                    key={month}
                    activeOpacity={0.75}
                    onPress={() => handleSelectMonth(index)}
                    style={[
                      styles.monthCell,
                      isSelected && styles.monthCellSelected,
                    ]}
                  >
                    <Text
                      style={[
                        styles.monthCellText,
                        isSelected && styles.monthCellTextSelected,
                      ]}
                    >
                      {month}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
};

export default MoneyScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  scrollContent: {
    paddingHorizontal: wp(5),
    paddingTop: hp(1),
    paddingBottom: hp(13),
  },
  periodCardSpacing: {
    marginTop: hp(1.6),
  },
  statsSpacing: {
    marginTop: hp(2),
  },
  loaderContainer: {
    marginTop: hp(2),
    paddingVertical: hp(5),
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorText: {
    marginTop: hp(1),
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.tiny,
    color: COLORS.red,
  },
  actionsSpacing: {
    marginTop: hp(3),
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
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: hp(1.5),
  },
  modalTitle: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.l2,
    color: COLORS.darkText,
  },
  yearSelectorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: hp(0.8),
    paddingHorizontal: wp(2),
    marginBottom: hp(1.4),
    borderRadius: wp(2.5),
    backgroundColor: COLORS.lightGrey,
  },
  yearArrowButton: {
    padding: wp(1.5),
  },
  yearText: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
  },
  monthGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: hp(1),
  },
  monthCell: {
    width: '31%',
    paddingVertical: hp(1.3),
    borderRadius: wp(2.5),
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthCellSelected: {
    backgroundColor: COLORS.approvalChipActiveBg,
  },
  monthCellText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
  },
  monthCellTextSelected: {
    fontFamily: FONTS.SEMI_OUTFIT,
    color: COLORS.approvalChipActiveText,
  },
});
