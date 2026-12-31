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
  Platform,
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
  BILLS_AND_PAYMENTS_SCREEN,
  CREATE_BILL_SCREEN,
  DUES_BY_FLAT_SCREEN,
  EXPENSE_SUMMARY_SCREEN,
  NOTIFICATIONS_SCREEN,
  REPORTS_SUMMARY_SCREEN,
  ADD_EXPENSE_SCREEN,
  SEND_REMINDERS_SCREEN,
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

type MoneyQuickActionRoute =
  | typeof DUES_BY_FLAT_SCREEN
  | typeof ADD_EXPENSE_SCREEN
  | typeof SEND_REMINDERS_SCREEN
  | typeof EXPENSE_SUMMARY_SCREEN
  | typeof REPORTS_SUMMARY_SCREEN
  | typeof CREATE_BILL_SCREEN;

const QUICK_ACTION_ROUTE_BY_ID: Record<number, MoneyQuickActionRoute> = {
  1: DUES_BY_FLAT_SCREEN,
  2: ADD_EXPENSE_SCREEN,
  3: SEND_REMINDERS_SCREEN,
  4: EXPENSE_SUMMARY_SCREEN,
  5: REPORTS_SUMMARY_SCREEN,
  6: CREATE_BILL_SCREEN,
};

const resolveQuickActionRoute = (
  actionId: number,
  actionName: string,
): MoneyQuickActionRoute | undefined => {
  if (QUICK_ACTION_ROUTE_BY_ID[actionId]) {
    return QUICK_ACTION_ROUTE_BY_ID[actionId];
  }
  const normalized = actionName.toLowerCase().trim();
  if (normalized.includes('dues')) {
    return DUES_BY_FLAT_SCREEN;
  }
  if (normalized.includes('expense summary')) {
    return EXPENSE_SUMMARY_SCREEN;
  }
  if (normalized.includes('expense')) {
    return ADD_EXPENSE_SCREEN;
  }
  if (normalized.includes('reminder')) {
    return SEND_REMINDERS_SCREEN;
  }
  if (normalized.includes('report')) {
    return REPORTS_SUMMARY_SCREEN;
  }
  if (normalized.includes('bill')) {
    return CREATE_BILL_SCREEN;
  }
  return undefined;
};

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

  const stats: MoneyStatItem[] = useMemo(() => {
    if (overview?.statistics && overview.statistics.length > 0) {
      return overview.statistics.map(stat => ({
        ...stat,
        iconName: stat.iconName || stat.icon,
      }));
    }

    return [
      {
        id: 'collected',
        title: 'Collected',
        value: overview?.collectedAmount ?? 0,
        formattedValue: formatCurrency(overview?.collectedAmount ?? 0),
        iconName: 'check-circle-outline',
        iconColor: '#16794B',
        iconBgColor: '#B9EBD0',
        textColor: '#292524',
        backgroundColor: '#DDF5E8',
        borderColor: '#B9EBD0',
        gradientColors: ['#F0FFF7', '#C9F0DC', '#A8E6C5'],
      },
      {
        id: 'pending',
        title: 'Pending',
        value: overview?.pendingAmount ?? 0,
        formattedValue: formatCurrency(overview?.pendingAmount ?? 0),
        iconName: 'clock-outline',
        iconColor: '#9A6700',
        iconBgColor: '#FFE7A3',
        textColor: '#292524',
        backgroundColor: '#FFF1CC',
        borderColor: '#F5D58A',
        gradientColors: ['#FFF9E8', '#FFE7B3', '#FBD38D'],
        action: {
          type: 'navigate',
          screen: DUES_BY_FLAT_SCREEN,
        },
      },
      {
        id: 'overdue',
        title: 'Overdue flats',
        value: overview?.overdueFlats ?? overview?.overdueBills ?? 0,
        formattedValue: String(
          overview?.overdueFlats ?? overview?.overdueBills ?? 0,
        ),
        iconName: 'alert-circle-outline',
        iconColor: '#BE3455',
        iconBgColor: '#FFD1DC',
        textColor: '#292524',
        backgroundColor: '#FFE8ED',
        borderColor: '#F9C2CF',
        gradientColors: ['#FFF1F3', '#FFDCE5', '#FBC2D0'],
        action: {
          type: 'navigate',
          screen: DUES_BY_FLAT_SCREEN,
        },
      },
      {
        id: 'expenses',
        title: 'Expenses this month',
        value: overview?.expenseThisMonth ?? 0,
        formattedValue: formatCurrency(overview?.expenseThisMonth ?? 0),
        iconName: 'currency-inr',
        iconColor: '#2457A6',
        iconBgColor: '#C5DBFF',
        textColor: '#292524',
        backgroundColor: '#E3EEFF',
        borderColor: '#C5DBFF',
        gradientColors: ['#F0F6FF', '#D2E3FF', '#B6D0FA'],
        action: {
          type: 'navigate',
          screen: EXPENSE_SUMMARY_SCREEN,
        },
      },
    ];
  }, [overview]);

  const handleQuickActionPress = useCallback(
    (actionId: number, actionName: string) => {
      const targetRoute = resolveQuickActionRoute(actionId, actionName);
      if (targetRoute) {
        navigation.navigate(targetRoute);
      }
    },
    [navigation],
  );

  const quickActions: MoneyQuickActionItem[] = useMemo(() => {
    const apiActions: MoneyQuickActionItem[] = (
      overview?.quickActions ?? []
    ).map(action => ({
      id: String(action.id),
      title: action.name,
      subtitle: action.desc,
      image: action.image,
      iconColor: action.iconColor,
      iconBgColor: action.iconBgColor,
      borderColor: action.borderColor,
      onPress: () => handleQuickActionPress(action.id, action.name),
    }));

    const hasViewAllBills = apiActions.some(a =>
      a.title.toLowerCase().includes('all bills'),
    );
    if (!hasViewAllBills) {
      apiActions.push({
        id: 'view-all-bills',
        title: 'View All Bills',
        subtitle: 'Browse all society bills & payment schedules',
        iconName: 'file-text',
        onPress: () => navigation.navigate(BILLS_AND_PAYMENTS_SCREEN),
      });
    }

    return apiActions;
  }, [overview?.quickActions, handleQuickActionPress, navigation]);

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
          onNotificationPress={() => navigation.navigate(NOTIFICATIONS_SCREEN)}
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
            onPressStat={item => {
              if (item.action?.screen) {
                navigation.navigate(item.action.screen as any);
                return;
              }
              if (item.id === 'pending' || item.id === 'overdue') {
                navigation.navigate(DUES_BY_FLAT_SCREEN);
              } else if (item.id === 'expenses') {
                navigation.navigate(EXPENSE_SUMMARY_SCREEN);
              }
            }}
            containerStyle={styles.statsSpacing}
          />
        )}

        {Boolean(error) && <Text style={styles.errorText}>{error}</Text>}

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
                onPress={() => setPickerYear(prev => prev - 1)}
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
                onPress={() => setPickerYear(prev => prev + 1)}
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
    paddingTop: Platform.OS === 'ios' ? hp(1) : 0,
    paddingBottom: hp(2),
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
  fixedBottomContainer: {
    paddingHorizontal: wp(5),
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.cardBorder,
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
