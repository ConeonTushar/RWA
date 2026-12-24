import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StatusBar,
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
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import {
  ComplaintBreakdownCard,
  ComplaintDetailHeader,
  ComplaintStatusBreakdown,
  SummaryBreakdownRow,
  SummaryStatusBarItem,
} from '../../components/complaints';
import VectorIcon from '../../components/elements/VectorIcon';
import { useAppDispatch, useAppSelector } from '../../stores/hooks';
import {
  selectComplaintsReportSummary,
  selectComplaintsReportSummaryError,
  selectComplaintsReportSummaryLoading,
} from './Services/ComplaintsSelectors';
import { fetchComplaintsReportSummary } from './Services/ComplaintsSlices';

const getStatusColor = (status: string): string => {
  switch (status) {
    case 'resolved':
      return COLORS.badgeGreenText;
    case 'in_progress':
      return COLORS.lightPrimary;
    case 'open':
      return COLORS.ownerWaitingText;
    case 'reopened':
      return COLORS.badgeUrgentText;
    default:
      return COLORS.textSecondary;
  }
};

const ComplaintSummaryScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const dispatch = useAppDispatch();

  const reportSummary = useAppSelector(selectComplaintsReportSummary);
  const loading = useAppSelector(selectComplaintsReportSummaryLoading);
  const error = useAppSelector(selectComplaintsReportSummaryError);

  const [selectedDate, setSelectedDate] = useState<Date>(() => new Date());
  const [tempDate, setTempDate] = useState<Date>(() => new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);

  const selectedMonth = selectedDate.getMonth() + 1;
  const selectedYear = selectedDate.getFullYear();

  const loadSummary = useCallback(() => {
    dispatch(
      fetchComplaintsReportSummary({
        month: selectedMonth,
        year: selectedYear,
      }),
    );
  }, [dispatch, selectedMonth, selectedYear]);

  useEffect(() => {
    loadSummary();
  }, [loadSummary]);

  const totalCount = reportSummary?.summary?.totalComplaints ?? 0;
  const resolvedCount = reportSummary?.summary?.resolved ?? 0;
  const openCount = reportSummary?.summary?.open ?? 0;
  const overdueCount = reportSummary?.summary?.overdue ?? 0;

  const displayPeriodLabel = useMemo(() => {
    const period = reportSummary?.reportingPeriod;
    if (
      period?.label &&
      period.month === selectedMonth &&
      period.year === selectedYear
    ) {
      return period.label;
    }
    return moment(selectedDate).format('MMMM YYYY');
  }, [
    reportSummary?.reportingPeriod,
    selectedDate,
    selectedMonth,
    selectedYear,
  ]);

  const statusBreakdown: SummaryStatusBarItem[] = useMemo(
    () =>
      (reportSummary?.statusBreakdown ?? []).map(item => ({
        label: item.label,
        count: String(item.count).padStart(2, '0'),
        progress: totalCount > 0 ? item.count / totalCount : 0,
        color: getStatusColor(item.status),
      })),
    [reportSummary?.statusBreakdown, totalCount],
  );

  const categoryBreakdown: SummaryBreakdownRow[] = useMemo(
    () =>
      (reportSummary?.categoryBreakdown ?? []).map(item => ({
        label: item.category,
        value: item.count,
      })),
    [reportSummary?.categoryBreakdown],
  );

  const slaBreakdown: SummaryBreakdownRow[] = useMemo(
    () => [
      {
        label: 'Within SLA',
        value: `${reportSummary?.slaSummary?.withinSla ?? 0}%`,
      },
      {
        label: 'Outside SLA',
        value: `${reportSummary?.slaSummary?.outsideSla ?? 0}%`,
      },
    ],
    [reportSummary?.slaSummary?.withinSla, reportSummary?.slaSummary?.outsideSla],
  );

  const overdueComplaints = reportSummary?.topOverdueComplaints ?? [];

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

  const handleExport = () => {
    Alert.alert(
      'Export Summary',
      `Exporting complaint summary report for ${displayPeriodLabel}...`,
    );
  };

  return (
    <View style={styles.screen}>
      <StatusBar
        barStyle="dark-content"
        {...(Platform.OS === 'android'
          ? { backgroundColor: COLORS.white }
          : {})}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={loading && Boolean(reportSummary)}
            onRefresh={loadSummary}
            tintColor={COLORS.darkBtn}
          />
        }
      >
        <ComplaintDetailHeader
          title="Complaint summary"
          onBackPress={() => navigation.goBack()}
        />

        {/* Reporting Period Selector */}
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={handleOpenPicker}
          style={styles.periodCard}
        >
          <View>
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

        {loading && !reportSummary ? (
          <View style={styles.loaderContainer}>
            <ActivityIndicator size="small" color={COLORS.darkBtn} />
          </View>
        ) : error && !reportSummary ? (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity onPress={loadSummary} style={styles.retryBtn}>
              <Text style={styles.retryBtnText}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            {/* 2x2 Stat Grid */}
            <View style={styles.statGrid}>
              <View style={styles.statRow}>
                <View style={styles.statCard}>
                  <Text style={styles.statLabel}>Total complaints</Text>
                  <Text style={styles.statValue}>{totalCount}</Text>
                </View>
                <View style={styles.statCard}>
                  <Text style={styles.statLabel}>Resolved</Text>
                  <Text style={styles.statValue}>{resolvedCount}</Text>
                </View>
              </View>

              <View style={styles.statRow}>
                <View style={styles.statCard}>
                  <Text style={styles.statLabel}>Open</Text>
                  <Text style={styles.statValue}>{openCount}</Text>
                </View>
                <View style={styles.statCard}>
                  <Text style={styles.statLabel}>Overdue</Text>
                  <Text style={[styles.statValue, styles.overdueValue]}>
                    {String(overdueCount).padStart(2, '0')}
                  </Text>
                </View>
              </View>
            </View>

            {/* Complaints By Status */}
            <ComplaintStatusBreakdown
              title="Complaints By Status"
              items={statusBreakdown}
              containerStyle={styles.sectionSpacing}
            />

            {/* Complaints By Category */}
            <ComplaintBreakdownCard
              title="Complaints By Category"
              rows={categoryBreakdown}
              containerStyle={styles.sectionSpacing}
            />

            {/* SLA Compliance */}
            <ComplaintBreakdownCard
              title="SLA Performance"
              rows={slaBreakdown}
              containerStyle={styles.sectionSpacing}
            />

            {/* Top Overdue Complaints */}
            <View style={styles.sectionSpacing}>
              <Text style={styles.sectionTitle}>Top Overdue Complaints</Text>
              {overdueComplaints.length > 0 ? (
                <View style={styles.overdueList}>
                  {overdueComplaints.map(item => (
                    <View key={item.complaintId} style={styles.overdueRow}>
                      <Text style={styles.overdueTitle}>{item.title}</Text>
                      <View style={styles.overdueBadge}>
                        <Text style={styles.overdueBadgeText}>
                          {item.overdueDays}{' '}
                          {item.overdueDays === 1 ? 'day' : 'days'}
                        </Text>
                      </View>
                    </View>
                  ))}
                </View>
              ) : (
                <Text style={styles.emptyOverdueText}>
                  No overdue complaints for this period.
                </Text>
              )}
            </View>
          </>
        )}

        {/* Export Button */}
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Export summary"
          activeOpacity={0.8}
          onPress={handleExport}
          style={styles.exportBtn}
        >
          <Text style={styles.exportBtnText}>Export summary</Text>
        </TouchableOpacity>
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
    </View>
  );
};

export default ComplaintSummaryScreen;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  scrollContent: {
    paddingHorizontal: wp(5),
    paddingTop: Platform.OS === 'ios' ? hp(1) : hp(2),
    paddingBottom: hp(5),
  },
  periodCard: {
    marginTop: hp(1.2),
    backgroundColor: COLORS.lightGrey,
    borderRadius: wp(3.5),
    paddingHorizontal: wp(4.5),
    paddingVertical: hp(1.6),
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  periodLabel: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
  },
  periodValue: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
    marginTop: hp(0.3),
  },
  statGrid: {
    marginTop: hp(2),
    gap: hp(1.5),
  },
  statRow: {
    flexDirection: 'row',
    gap: wp(3),
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: wp(4),
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    paddingHorizontal: wp(4),
    paddingVertical: hp(1.8),
  },
  statLabel: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
  },
  statValue: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.l1,
    color: COLORS.darkText,
    marginTop: hp(0.6),
  },
  overdueValue: {
    color: COLORS.red,
  },
  loaderContainer: {
    paddingVertical: hp(6),
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorContainer: {
    paddingVertical: hp(5),
    alignItems: 'center',
    gap: hp(1.2),
  },
  errorText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.red,
    textAlign: 'center',
  },
  retryBtn: {
    paddingHorizontal: wp(5),
    paddingVertical: hp(0.9),
    borderRadius: wp(3),
    backgroundColor: COLORS.darkBtn,
  },
  retryBtnText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.white,
  },
  sectionSpacing: {
    marginTop: hp(2.6),
  },
  sectionTitle: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
    marginBottom: hp(1.4),
  },
  overdueList: {
    gap: hp(1.5),
  },
  overdueRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  overdueTitle: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.minTiny,
    color: COLORS.darkText,
  },
  overdueBadge: {
    backgroundColor: COLORS.badgeUrgentBg,
    paddingHorizontal: wp(3.5),
    paddingVertical: hp(0.45),
    borderRadius: wp(4),
  },
  overdueBadgeText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.badgeUrgentText,
  },
  emptyOverdueText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
  },
  exportBtn: {
    width: '100%',
    height: hp(5.6),
    borderRadius: wp(3.5),
    borderWidth: 1,
    borderColor: COLORS.darkBtn,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: hp(3.5),
  },
  exportBtnText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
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
    borderBottomColor: COLORS.cardBorder,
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
});
