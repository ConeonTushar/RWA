import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Platform,
  Pressable,
  RefreshControl,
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
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import moment from 'moment';
import LinearGradient from 'react-native-linear-gradient';
import { VectorIcon } from '../../components/elements';
import {
  ComplaintsMiniStatsRow,
  DefaulterItem,
  ExpenseCategoryBreakdownCard,
  ExpenseCategoryStat,
  MiniStatBox,
  MoneyDetailHeader,
  MoneyStatItem,
  MoneyStatsGrid,
  TopDefaultersCard,
} from '../../components/money';
import { SCREENPARAMS } from '../../navigations/types';
import { DUES_BY_FLAT_SCREEN, FLAT_LEDGER_SCREEN } from '../../navigations/url';
import { useAppDispatch, useAppSelector } from '../../stores/hooks';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { formatCurrency, hp, wp } from '../../utils/helper';
import {
  selectReportsSummary,
  selectReportsSummaryError,
  selectReportsSummaryLoading,
} from './Services/MoneySelectors';
import { fetchReportsSummary } from './Services/MoneySlices';

const formatCompactCurrency = (amount: number): string => {
  if (amount >= 10000000) {
    const crores = amount / 10000000;
    return `₹${
      Number.isInteger(crores) ? crores : Number(crores.toFixed(2))
    }Cr`;
  }
  if (amount >= 100000) {
    const lakhs = amount / 100000;
    return `₹${Number.isInteger(lakhs) ? lakhs : Number(lakhs.toFixed(2))}L`;
  }
  return formatCurrency(amount);
};

const ReportsSummaryScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<SCREENPARAMS>>();
  const dispatch = useAppDispatch();

  const reportsSummary = useAppSelector(selectReportsSummary);
  const loading = useAppSelector(selectReportsSummaryLoading);
  const error = useAppSelector(selectReportsSummaryError);

  const [selectedDate, setSelectedDate] = useState<Date>(() => new Date());
  const [tempDate, setTempDate] = useState<Date>(() => new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);

  const selectedMonth = selectedDate.getMonth() + 1;
  const selectedYear = selectedDate.getFullYear();

  const loadSummary = useCallback(() => {
    dispatch(
      fetchReportsSummary({
        month: selectedMonth,
        year: selectedYear,
      }),
    );
  }, [dispatch, selectedMonth, selectedYear]);

  useEffect(() => {
    loadSummary();
  }, [loadSummary]);

  const handleOpenPicker = () => {
    setTempDate(selectedDate);
    setShowDatePicker(true);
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
      setTempDate(pickedDate);
    }
  };

  const displayPeriodLabel = useMemo(() => {
    const period = reportsSummary?.reportingPeriod;
    if (period?.month && period?.year) {
      return moment({ year: period.year, month: period.month - 1 }).format(
        'MMMM YYYY',
      );
    }
    return moment(selectedDate).format('MMMM YYYY');
  }, [reportsSummary?.reportingPeriod, selectedDate]);

  const billingStats: MoneyStatItem[] = useMemo(
    () => [
      {
        id: 'billed',
        label: 'Billed',
        value: formatCompactCurrency(
          reportsSummary?.financialSummary?.billed ?? 0,
        ),
      },
      {
        id: 'collected',
        label: 'Collected',
        value: formatCompactCurrency(
          reportsSummary?.financialSummary?.collected ?? 0,
        ),
      },
    ],
    [
      reportsSummary?.financialSummary?.billed,
      reportsSummary?.financialSummary?.collected,
    ],
  );

  const topDefaulters: DefaulterItem[] = useMemo(() => {
    if (!reportsSummary?.topDefaulters) return [];
    return reportsSummary.topDefaulters.map(item => {
      const towerAndFlat = [item.tower, item.flatNo]
        .filter(Boolean)
        .join(' - ');
      return {
        id: String(item.flatId),
        flatNumber: towerAndFlat || item.flatNumber || `Flat ${item.flatId}`,
        amount: formatCurrency(item.outstandingAmount),
      };
    });
  }, [reportsSummary?.topDefaulters]);

  const expenseCategories: ExpenseCategoryStat[] = useMemo(() => {
    if (!reportsSummary?.expensesByCategory) return [];
    return reportsSummary.expensesByCategory.map(item => ({
      id: String(item.categoryId),
      label: item.categoryName,
      percentage: Number(item.percentage) || 0,
    }));
  }, [reportsSummary?.expensesByCategory]);

  const complaintStats: MiniStatBox[] = useMemo(
    () => [
      {
        id: 'open',
        value: String(reportsSummary?.complaints?.open ?? 0),
        label: 'Open',
      },
      {
        id: 'resolved',
        value: String(reportsSummary?.complaints?.resolved ?? 0),
        label: 'Resolved',
      },
      {
        id: 'avg',
        value: `${reportsSummary?.complaints?.averageResolutionDays ?? 0}d`,
        label: 'Avg. resolution',
      },
    ],
    [
      reportsSummary?.complaints?.averageResolutionDays,
      reportsSummary?.complaints?.open,
      reportsSummary?.complaints?.resolved,
    ],
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.headerWrapper}>
        <MoneyDetailHeader
          title="Reports summary"
          onBackPress={() => navigation.goBack()}
        />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={loading && Boolean(reportsSummary)}
            onRefresh={loadSummary}
          />
        }
      >
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={handleOpenPicker}
          style={styles.periodCard}
        >
          <LinearGradient
            colors={[COLORS.applicantMintStart, COLORS.applicantMintEnd]}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.periodTextColumn}>
            <Text style={styles.periodLabel}>Reporting period</Text>
            <Text style={styles.periodValue}>{displayPeriodLabel}</Text>
          </View>
          <VectorIcon
            type="Feather"
            name="chevron-down"
            size={wp(5)}
            color={COLORS.darkText}
          />
        </TouchableOpacity>

        {Boolean(error) && <Text style={styles.errorText}>{error}</Text>}

        {loading && !reportsSummary ? (
          <View style={styles.loaderContainer}>
            <ActivityIndicator size="small" color={COLORS.greenPrimary} />
          </View>
        ) : (
          <>
            <MoneyStatsGrid
              stats={billingStats}
              containerStyle={styles.statsSpacing}
            />

            {topDefaulters.length > 0 ? (
              <TopDefaultersCard
                items={topDefaulters}
                onPressSeeAll={() => navigation.navigate(DUES_BY_FLAT_SCREEN)}
                onPressItem={item =>
                  navigation.navigate(FLAT_LEDGER_SCREEN, {
                    flat: {
                      id: item.id,
                      flatNumber: item.flatNumber,
                      residentName: '',
                      status: 'Due',
                      amountDue: item.amount,
                      outstandingLabel: 'Outstanding',
                    },
                  })
                }
                containerStyle={styles.sectionSpacing}
              />
            ) : (
              <View style={styles.sectionSpacing}>
                <Text style={styles.emptySectionTitle}>TOP DEFAULTERS</Text>
                <Text style={styles.emptyText}>No defaulters found.</Text>
              </View>
            )}

            {expenseCategories.length > 0 ? (
              <ExpenseCategoryBreakdownCard
                categories={expenseCategories}
                containerStyle={styles.sectionSpacing}
              />
            ) : (
              <View style={styles.sectionSpacing}>
                <Text style={styles.emptyCategoryTitle}>
                  Expenses By Category
                </Text>
                <Text style={styles.emptyText}>
                  No expense categories found.
                </Text>
              </View>
            )}

            <ComplaintsMiniStatsRow
              items={complaintStats}
              containerStyle={styles.sectionSpacing}
            />
          </>
        )}
      </ScrollView>

      <Modal
        visible={showDatePicker && Platform.OS === 'ios'}
        transparent
        animationType="fade"
        onRequestClose={() => setShowDatePicker(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setShowDatePicker(false)}
        >
          <Pressable style={styles.iosPickerCard} onPress={() => {}}>
            <View style={styles.iosPickerHeader}>
              <Text style={styles.iosPickerTitle}>Select reporting period</Text>
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => {
                  setSelectedDate(tempDate);
                  setShowDatePicker(false);
                }}
              >
                <Text style={styles.iosPickerDone}>Done</Text>
              </TouchableOpacity>
            </View>
            <DateTimePicker
              value={tempDate}
              mode="date"
              display="spinner"
              maximumDate={new Date()}
              onChange={handleDateChange}
            />
          </Pressable>
        </Pressable>
      </Modal>

      {showDatePicker && Platform.OS === 'android' && (
        <DateTimePicker
          value={selectedDate}
          mode="date"
          maximumDate={new Date()}
          onChange={handleDateChange}
        />
      )}
    </SafeAreaView>
  );
};

export default ReportsSummaryScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  headerWrapper: {
    paddingHorizontal: wp(5),
  },
  periodCard: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: wp(4),
    borderWidth: 1,
    borderColor: COLORS.applicantMintBorder,
    overflow: 'hidden',
    paddingHorizontal: wp(4.5),
    paddingVertical: hp(1.6),
    backgroundColor: COLORS.white,
  },
  periodTextColumn: {
    flex: 1,
    paddingRight: wp(2),
  },
  periodLabel: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.textSecondary,
  },
  periodValue: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
    marginTop: hp(0.3),
  },
  statsSpacing: {
    marginTop: hp(2),
  },
  scrollContent: {
    paddingHorizontal: wp(5),
    paddingTop: hp(1.2),
    paddingBottom: hp(4),
  },
  sectionSpacing: {
    marginTop: hp(3),
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'flex-end',
  },
  iosPickerCard: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: wp(5),
    borderTopRightRadius: wp(5),
    paddingBottom: hp(2),
  },
  iosPickerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: wp(5),
    paddingVertical: hp(1.6),
    borderBottomWidth: 1,
    borderBottomColor: COLORS.statCardBorder,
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
  loaderContainer: {
    paddingVertical: hp(6),
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.red,
    marginTop: hp(1.2),
  },
  emptySectionTitle: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.darkText,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    marginBottom: hp(1),
  },
  emptyCategoryTitle: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.tiny,
    color: COLORS.darkText,
    marginBottom: hp(1),
  },
  emptyText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
  },
});
