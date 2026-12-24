import React, { useCallback, useEffect, useMemo } from 'react';
import {
  StyleSheet,
  View,
  ScrollView,
  StatusBar,
  Platform,
  Alert,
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
  COMPLAINTS_TAB,
  CREATE_NOTICE_SCREEN,
  EVENTS_SCREEN,
  EXPENSE_SUMMARY_SCREEN,
  MONEY_TAB,
  NOTICES_SCREEN,
  NOTIFICATIONS_SCREEN,
  REGISTRATION_STEPS_SCREEN,
  SOS_ALERTS_LIST_SCREEN,
  VISITOR_LOG_SCREEN,
} from '../../navigations/url';
import { useAppDispatch, useAppSelector } from '../../stores/hooks';
import { fetchHomeDashboard } from './Services/HomeScreenSlices';
import {
  selectDashboardEmergency,
  selectDashboardHeader,
  selectDashboardQuickActions,
  selectDashboardSocietyOverview,
  selectDashboardStatistics,
  selectDashboardTheme,
  selectHomeDashboardLoading,
} from './Services/HomeScreenselectors';
import { fetchOnboardingProgress } from '../Onboarding/Services/Auth.slices';
import { selectOnboardingProgress } from '../Onboarding/Services/Auth.selector';
import { resolveOnboardingDestination } from '../Onboarding/Services/onboardingProgressHelper';

const QUICK_ACTION_ICON_MAP: Record<string, string> = {
  users: 'account-group-outline',
  'user-round': 'account-outline',
  'message-square-warning': 'alert-circle-outline',
  wallet: 'wallet-outline',
  bell: 'bell-outline',
  'calendar-check': 'calendar-check-outline',
};

const SCREEN_ROUTE_MAP: Record<string, string> = {
  emergency: SOS_ALERTS_LIST_SCREEN,
  visitors: VISITOR_LOG_SCREEN,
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

const HomeScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const dispatch = useAppDispatch();

  const loading = useAppSelector(selectHomeDashboardLoading);
  const header = useAppSelector(selectDashboardHeader);
  const emergencySection = useAppSelector(selectDashboardEmergency);
  const statistics = useAppSelector(selectDashboardStatistics);
  const societyOverview = useAppSelector(selectDashboardSocietyOverview);
  const quickActionsData = useAppSelector(selectDashboardQuickActions);
  const onboardingProgress = useAppSelector(selectOnboardingProgress);
  console.log('==========>', societyOverview);
  useEffect(() => {
    dispatch(fetchHomeDashboard());
  }, [dispatch]);

  useFocusEffect(
    useCallback(() => {
      dispatch(fetchOnboardingProgress());
    }, [dispatch]),
  );

  const handleRefresh = useCallback(() => {
    dispatch(fetchHomeDashboard());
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

  const handleActivityPress = (activity: ActivityItem) => {
    Alert.alert(activity.title, `${activity.subtitle}\nTime: ${activity.time}`);
  };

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
      onPress: () => navigateByScreenKey(item.action?.screen),
    }));
  }, [navigateByScreenKey, quickActionsData]);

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
            title={emergencySection?.title || 'SOS FROM B-402'}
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
                      value={stat.value ?? 0}
                      onPress={() => navigateByScreenKey(stat.action?.screen)}
                    />
                  </React.Fragment>
                ))}
              </View>
            ))}
          </View>
        ) : (
          <StatsGrid
            pendingApprovals="00"
            openComplaints="00"
            duesCollected="₹0L"
            duesTotal="₹0 total"
            visitorsToday="0"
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
              societyOverview?.formattedCount ?? societyOverview?.count ?? '03'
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
          onItemPress={handleActivityPress}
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
