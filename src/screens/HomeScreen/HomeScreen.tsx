import React, { useCallback, useEffect, useMemo } from 'react';
import {
  StyleSheet,
  View,
  ScrollView,
  StatusBar,
  Platform,
  RefreshControl,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { COLORS } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import {
  HomeHeader,
  SosAlertCard,
  StatsGrid,
  StatCard,
  ExpensesBannerCard,
  QuickActions,
  QuickActionItem,
  RecentActivitySection,
  ActivityItem,
  OnboardingIncompleteCard,
} from '../../components/home';
import {
  APPROVAL_TAB,
  BILLS_AND_PAYMENTS_SCREEN,
  BOOKING_APPROVAL_DETAIL_SCREEN,
  COMPLAINT_DETAIL_SCREEN,
  COMPLAINTS_TAB,
  CREATE_NOTICE_SCREEN,
  EVENTS_SCREEN,
  EXPENSE_APPROVAL_SCREEN,
  EXPENSE_SUMMARY_SCREEN,
  FLAT_LEDGER_SCREEN,
  GUARD_DETAIL_SCREEN,
  HELPER_APPLICATION_SCREEN,
  INCIDENT_DETAIL_SCREEN,
  MONEY_TAB,
  NOTICES_SCREEN,
  NOTIFICATIONS_SCREEN,
  PERMISSION_REQUEST_DETAIL_SCREEN,
  POLL_RESULTS_SCREEN,
  REGISTRATION_STEPS_SCREEN,
  RESIDENT_DETAIL_SCREEN,
  RESIDENT_REQUEST_DETAIL_SCREEN,
  SOS_ALERTS_LIST_SCREEN,
  SOS_MONITOR_SCREEN,
  VENDOR_REQUEST_DETAIL_SCREEN,
  VISITOR_LOG_SCREEN,
} from '../../navigations/url';
import { useAppDispatch, useAppSelector } from '../../stores/hooks';
import {
  fetchHomeDashboard,
  fetchRecentActivity,
} from './Services/HomeScreenSlices';
import {
  selectDashboardEmergency,
  selectDashboardHeader,
  selectDashboardQuickActions,
  selectDashboardSocietyOverview,
  selectDashboardStatistics,
  selectHomeDashboardLoading,
  selectRecentActivity,
} from './Services/HomeScreenselectors';
import { RecentActivityApiItem } from './Services/HomeScreenTypes';
import { fetchOnboardingProgress } from '../Onboarding/Services/Auth.slices';
import { selectOnboardingProgress } from '../Onboarding/Services/Auth.selector';
import { resolveOnboardingDestination } from '../Onboarding/Services/onboardingProgressHelper';

const QUICK_ACTION_ICON_MAP: Record<string, string> = {
  users: 'account-group-outline',
  'user-round': 'account-outline',
  'user-check': 'account-check-outline',
  'message-square-warning': 'alert-circle-outline',
  wallet: 'wallet-outline',
  'indian-rupee': 'currency-inr',
  bell: 'bell-outline',
  'calendar-check': 'calendar-check-outline',
};

const SCREEN_ROUTE_MAP: Record<string, string> = {
  emergency: SOS_ALERTS_LIST_SCREEN,
  visitors: VISITOR_LOG_SCREEN,
  approvals: APPROVAL_TAB,
  members: APPROVAL_TAB,
  flats: APPROVAL_TAB,
  'occupied-flats': APPROVAL_TAB,
  'vacant-flats': APPROVAL_TAB,
  complaints: COMPLAINTS_TAB,
  maintenance: MONEY_TAB,
  notices: NOTICES_SCREEN,
  amenities: EVENTS_SCREEN,
  'expense-approvals': EXPENSE_SUMMARY_SCREEN,
};

const ACTIVITY_ICON_MAP: Record<string, string> = {
  approval: 'check-circle-outline',
  resident: 'check-circle-outline',
  payment: 'currency-inr',
  dues: 'currency-inr',
  expense: 'currency-inr',
  complaint: 'alert-circle-outline',
  ticket: 'alert-circle-outline',
  notice: 'bell-outline',
  visitor: 'account-outline',
  sos: 'alert-octagon-outline',
  emergency: 'alert-octagon-outline',
};

const formatActivityTime = (item: RecentActivityApiItem): string => {
  if (item.formattedTime) return item.formattedTime;
  if (item.time) return item.time;
  const rawDate = item.createdAt || item.timestamp;
  if (!rawDate) return '';
  const parsed = new Date(rawDate);
  if (Number.isNaN(parsed.getTime())) return String(rawDate);
  return parsed.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

const HomeScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const dispatch = useAppDispatch();

  const loading = useAppSelector(selectHomeDashboardLoading);
  const header = useAppSelector(selectDashboardHeader);
  const emergencySection = useAppSelector(selectDashboardEmergency);
  const statistics = useAppSelector(selectDashboardStatistics);
  const societyOverview = useAppSelector(selectDashboardSocietyOverview);
  const quickActionsData = useAppSelector(selectDashboardQuickActions);
  const recentActivityData = useAppSelector(selectRecentActivity);
  const onboardingProgress = useAppSelector(selectOnboardingProgress);
  useEffect(() => {
    dispatch(fetchHomeDashboard());
    dispatch(fetchRecentActivity({ page: 1, limit: 10, type: 'all' }));
  }, [dispatch]);

  useFocusEffect(
    useCallback(() => {
      dispatch(fetchOnboardingProgress());
    }, [dispatch]),
  );

  const handleRefresh = useCallback(() => {
    dispatch(fetchHomeDashboard());
    dispatch(fetchRecentActivity({ page: 1, limit: 10, type: 'all' }));
    dispatch(fetchOnboardingProgress());
  }, [dispatch]);

  const onboardingInfo = useMemo(() => {
    if (!onboardingProgress) {
      return null;
    }
    return resolveOnboardingDestination(onboardingProgress);
  }, [onboardingProgress]);

  const handleIncompleteCardPress = useCallback(() => {
    if (!onboardingInfo || onboardingInfo.isCompleted) {
      return;
    }
    navigation.navigate(
      REGISTRATION_STEPS_SCREEN,
      onboardingInfo.societyId
        ? { societyId: onboardingInfo.societyId }
        : undefined,
    );
  }, [navigation, onboardingInfo]);

  const navigateByScreenKey = useCallback(
    (screenKey?: string) => {
      if (!screenKey) {
        return;
      }
      const targetRoute = SCREEN_ROUTE_MAP[screenKey];
      if (targetRoute) {
        navigation.navigate(targetRoute);
      }
    },
    [navigation],
  );

  const handleNotificationPress = () => {
    navigation.navigate(NOTIFICATIONS_SCREEN);
  };

  const handleSosPress = () => {
    navigation.navigate(SOS_ALERTS_LIST_SCREEN);
  };

  const handleActivityPress = useCallback(
    (item: RecentActivityApiItem) => {
      const targetId =
        item.entityId ?? item.referenceId ?? item.targetId ?? item.id;
      const screenKey = (
        item.action?.screen ||
        item.screen ||
        ''
      ).toLowerCase();
      const typeKey = (item.type || item.category || '').toLowerCase();
      const key = screenKey || typeKey;

      if (item.action?.screen && item.action?.params) {
        const directRoute =
          SCREEN_ROUTE_MAP[item.action.screen] || item.action.screen;
        navigation.navigate(directRoute, item.action.params);
        return;
      }

      if (key.includes('complaint') || key.includes('ticket')) {
        if (targetId != null) {
          navigation.navigate(COMPLAINT_DETAIL_SCREEN, {
            item: { id: String(targetId), title: item.title },
          });
        } else {
          navigation.navigate(COMPLAINTS_TAB);
        }
        return;
      }

      if (key.includes('vendor')) {
        if (targetId != null) {
          navigation.navigate(VENDOR_REQUEST_DETAIL_SCREEN, {
            item: { id: String(targetId) },
          });
        } else {
          navigation.navigate(APPROVAL_TAB);
        }
        return;
      }

      if (key.includes('permission')) {
        if (targetId != null) {
          navigation.navigate(PERMISSION_REQUEST_DETAIL_SCREEN, {
            item: { id: String(targetId) },
          });
        } else {
          navigation.navigate(APPROVAL_TAB);
        }
        return;
      }

      if (key.includes('booking') || key.includes('amenity')) {
        if (targetId != null) {
          navigation.navigate(BOOKING_APPROVAL_DETAIL_SCREEN, {
            item: { id: String(targetId) },
          });
        } else {
          navigation.navigate(EVENTS_SCREEN);
        }
        return;
      }

      if (key.includes('expense')) {
        if (targetId != null) {
          navigation.navigate(EXPENSE_APPROVAL_SCREEN, {
            expenseId: targetId,
          });
        } else {
          navigation.navigate(EXPENSE_SUMMARY_SCREEN);
        }
        return;
      }

      if (
        key.includes('resident') ||
        key.includes('approval') ||
        key.includes('member')
      ) {
        if (item.flatId != null && !key.includes('approval')) {
          navigation.navigate(RESIDENT_DETAIL_SCREEN, {
            resident: {
              id: String(targetId ?? item.flatId),
              flatId: String(item.flatId),
              name: item.userName || item.actor || item.title || 'Resident',
              flatNumber: item.flatNumber || '-',
              tower: '-',
              roleLabel: 'Resident',
              phone: '',
              category: 'owners',
              status: 'Active',
            },
          });
        } else if (targetId != null) {
          navigation.navigate(RESIDENT_REQUEST_DETAIL_SCREEN, {
            item: { id: String(targetId) },
          });
        } else {
          navigation.navigate(APPROVAL_TAB);
        }
        return;
      }

      if (
        key.includes('payment') ||
        key.includes('dues') ||
        key.includes('bill') ||
        key.includes('maintenance')
      ) {
        if (item.flatId != null) {
          navigation.navigate(FLAT_LEDGER_SCREEN, {
            flat: {
              id: String(item.flatId),
              flatNumber: item.flatNumber || '',
            },
          });
        } else {
          navigation.navigate(BILLS_AND_PAYMENTS_SCREEN);
        }
        return;
      }

      if (key.includes('sos') || key.includes('emergency')) {
        if (targetId != null) {
          navigation.navigate(SOS_MONITOR_SCREEN, { alertId: targetId });
        } else {
          navigation.navigate(SOS_ALERTS_LIST_SCREEN);
        }
        return;
      }

      if (key.includes('incident')) {
        navigation.navigate(INCIDENT_DETAIL_SCREEN, {
          incidentId: targetId,
        });
        return;
      }

      if (key.includes('guard')) {
        navigation.navigate(GUARD_DETAIL_SCREEN, { guardId: targetId });
        return;
      }

      if (key.includes('poll')) {
        navigation.navigate(POLL_RESULTS_SCREEN, { pollId: targetId });
        return;
      }

      if (key.includes('helper') || key.includes('daily_help')) {
        navigation.navigate(HELPER_APPLICATION_SCREEN, {
          assignmentId: targetId,
        });
        return;
      }

      if (key.includes('notice')) {
        navigation.navigate(NOTICES_SCREEN);
        return;
      }

      if (key.includes('visitor')) {
        navigation.navigate(VISITOR_LOG_SCREEN);
        return;
      }

      if (item.action?.screen) {
        navigateByScreenKey(item.action.screen);
      }
    },
    [navigateByScreenKey, navigation],
  );

  const mappedQuickActions: QuickActionItem[] | undefined = useMemo(() => {
    const visibleItems = quickActionsData.filter(
      item => item.visible !== false,
    );
    if (visibleItems.length === 0) {
      return undefined;
    }
    return visibleItems.map(item => ({
      id: item.id,
      label: item.title,
      iconName: QUICK_ACTION_ICON_MAP[item.icon] || 'circle-outline',
      iconType: 'MaterialCommunityIcons',
      iconColor: item.iconColor,
      textColor: item.textColor,
      backgroundColor: item.backgroundColor,
      onPress: () => navigateByScreenKey(item.action?.screen),
    }));
  }, [navigateByScreenKey, quickActionsData]);

  const mappedActivities: ActivityItem[] = useMemo(() => {
    return recentActivityData.map((item, index) => {
      const typeKey = (item.type || item.category || '').toLowerCase();
      const subtitle =
        item.subtitle ||
        item.description ||
        item.message ||
        [item.actor || item.userName, item.flatNumber]
          .filter(Boolean)
          .join(' · ') ||
        '';
      return {
        id: String(item.id ?? `activity-${index}`),
        title: item.title || item.message || 'Activity',
        time: formatActivityTime(item),
        subtitle,
        iconName:
          item.iconName ||
          (item.icon && QUICK_ACTION_ICON_MAP[item.icon]) ||
          ACTIVITY_ICON_MAP[typeKey] ||
          'check-circle-outline',
        iconType: 'MaterialCommunityIcons',
        onPress: () => handleActivityPress(item),
      };
    });
  }, [handleActivityPress, recentActivityData]);

  const statRows = useMemo(() => {
    const rows: Array<typeof statistics> = [];
    for (let i = 0; i < statistics.length; i += 2) {
      rows.push(statistics.slice(i, i + 2));
    }
    return rows;
  }, [statistics]);

  return (
    <View style={styles.screen}>
      <StatusBar
        barStyle="dark-content"
        {...(Platform.OS === 'android'
          ? { backgroundColor: COLORS.white }
          : {})}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={handleRefresh} />
        }
      >
        {/* Header: Greeting, User & Society name, Notifications */}
        <HomeHeader
          greeting={
            header?.greeting ? header.greeting.toUpperCase() : 'GOOD MORNING'
          }
          userName={
            'Welcome back, ' + header?.title || 'Welcome back, President'
          }
          societyName={header?.subtitle || 'Green Valley Residency'}
          onNotificationPress={handleNotificationPress}
          hasUnreadNotification={true}
        />

        {/* Incomplete Onboarding / Registration Card */}
        {onboardingInfo && !onboardingInfo.isCompleted && (
          <OnboardingIncompleteCard
            completionPercentage={onboardingInfo.completionPercentage}
            nextStepLabel={onboardingInfo.nextStepLabel}
            onPress={handleIncompleteCardPress}
          />
        )}

        {/* SOS Emergency Alert Card */}
        {emergencySection?.visible !== false && (
          <SosAlertCard
            title={emergencySection?.title || 'Emergency SOS'}
            description={
              emergencySection?.description ||
              'Emergency alert received. Tap to respond.'
            }
            onPress={() =>
              emergencySection?.action?.screen
                ? navigateByScreenKey(emergencySection.action.screen)
                : handleSosPress()
            }
          />
        )}

        {/* 2x2 Stats Grid */}
        {statRows.length > 0 ? (
          <View style={styles.statsGridContainer}>
            {statRows.map((row, rowIndex) => (
              <View key={`stat-row-${rowIndex}`} style={styles.statsRow}>
                {row.map((stat, colIndex) => (
                  <React.Fragment key={stat.id}>
                    {colIndex > 0 && <View style={styles.statsGap} />}
                    <StatCard
                      title={stat.title}
                      value={stat.formattedValue ?? stat.value ?? 0}
                      iconName={
                        stat.icon ? QUICK_ACTION_ICON_MAP[stat.icon] : undefined
                      }
                      iconColor={stat.iconColor}
                      iconBgColor={stat.iconBgColor}
                      textColor={stat.textColor}
                      backgroundColor={stat.backgroundColor}
                      borderColor={stat.borderColor}
                      gradientColors={stat.gradientColors}
                      onPress={() => navigateByScreenKey(stat.action?.screen)}
                    />
                  </React.Fragment>
                ))}
              </View>
            ))}
          </View>
        ) : (
          <StatsGrid
            onPressPendingApprovals={() => navigation.navigate(APPROVAL_TAB)}
            onPressOpenComplaints={() => navigation.navigate(COMPLAINTS_TAB)}
            onPressDues={() => navigation.navigate(MONEY_TAB)}
          />
        )}

        {/* Society Overview / Expenses Banner */}
        {societyOverview?.visible !== false && (
          <ExpensesBannerCard
            title={societyOverview?.title || 'Expenses waiting for you'}
            subtitle={societyOverview?.subtitle || 'Pending expense approvals'}
            count={
              societyOverview?.formattedCount ?? societyOverview?.count ?? ''
            }
            iconName={societyOverview?.icon || 'receipt'}
            backgroundColor={societyOverview?.backgroundColor}
            textColor={societyOverview?.textColor}
            subtitleColor={societyOverview?.subtitleColor}
            iconColor={societyOverview?.iconColor}
            iconBackgroundColor={societyOverview?.iconBackgroundColor}
            onPress={() =>
              societyOverview?.action?.screen
                ? navigateByScreenKey(societyOverview.action.screen)
                : navigation.navigate(APPROVAL_TAB)
            }
          />
        )}

        {/* Quick Actions */}
        <QuickActions
          title="QUICK ACTIONS"
          actions={mappedQuickActions}
          onPressPost={() => navigation.navigate(CREATE_NOTICE_SCREEN)}
          onPressEmergency={handleSosPress}
          onPressApprove={() => navigation.navigate(APPROVAL_TAB)}
          onPressRecord={() => navigation.navigate(MONEY_TAB)}
        />

        {/* Recent Activity Feed */}
        <RecentActivitySection
          title="RECENT ACTIVITY"
          activities={mappedActivities}
        />
      </ScrollView>
    </View>
  );
};

export default HomeScreen;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  scrollContent: {
    paddingHorizontal: wp(5),
    paddingBottom: hp(4),
    gap: hp(1.8),
  },
  statsGridContainer: {
    width: '100%',
    gap: hp(1.2),
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    width: '100%',
  },
  statsGap: {
    width: wp(2.8),
  },
});
