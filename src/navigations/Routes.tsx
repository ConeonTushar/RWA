import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import {
  LinkingOptions,
  NavigationContainer,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { navigationRef } from './types';
import { flushPendingNotification } from '../services/fcmService';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { RWA_USER_TOKEN_KEY } from '../utils/constants';
import { COLORS } from '../utils/font';
import { useAppDispatch } from '../stores/hooks';
import { fetchOnboardingProgress } from '../screens/Onboarding/Services/Auth.slices';
import { resolveOnboardingDestination } from '../screens/Onboarding/Services/onboardingProgressHelper';
import {
  SPLASH_SCREEN,
  LOGIN_SCREEN,
  OTP_SCREEN,
  SELECT_SOCIETY_SCREEN,
  PROFILE_SCREEN,
  SOCIETY_BASICS_SCREEN,
  SOCIETY_ADDRESS_SCREEN,
  SOCIETY_STRUCTURE_SCREEN,
  SOCIETY_CONTACT_SCREEN,
  SOCIETY_DOCUMENTS_SCREEN,
  REGISTRATION_STEPS_SCREEN,
  VERIFICATION_PENDING_SCREEN,
  MAIN_TAB_NAVIGATOR,
  NOTIFICATIONS_SCREEN,
  SOS_ALERTS_LIST_SCREEN,
  SOS_MONITOR_SCREEN,
  APPROVAL_CATEGORY_LIST_SCREEN,
  RESIDENT_REQUEST_DETAIL_SCREEN,
  REQUEST_MORE_INFO_SCREEN,
  VENDOR_REQUEST_DETAIL_SCREEN,
  PERMISSION_REQUEST_DETAIL_SCREEN,
  BOOKING_APPROVAL_DETAIL_SCREEN,
  LOCAL_BUSINESSES_SCREEN,
  LOCAL_BUSINESS_DETAIL_SCREEN,
  COMPLAINT_DETAIL_SCREEN,
  ASSIGN_COMPLAINT_SCREEN,
  UPDATE_COMPLAINT_SCREEN,
  COMPLAINT_SUMMARY_SCREEN,
  DUES_BY_FLAT_SCREEN,
  FLAT_LEDGER_SCREEN,
  SEND_REMINDERS_SCREEN,
  RECORD_PAYMENT_SCREEN,
  ADD_CHARGE_OR_WAIVER_SCREEN,
  EXPENSE_SUMMARY_SCREEN,
  ADD_EXPENSE_SCREEN,
  EXPENSE_APPROVAL_SCREEN,
  CREATE_BILL_SCREEN,
  BILLS_AND_PAYMENTS_SCREEN,
  CREATE_BILL_SCHEDULE_SCREEN,
  BILL_PREVIEW_SCREEN,
  REPORTS_SUMMARY_SCREEN,
  PAYMENT_SUCCESS_SCREEN,
  NOTICES_SCREEN,
  CREATE_NOTICE_SCREEN,
  EMERGENCY_BROADCAST_SCREEN,
  CREATE_EMERGENCY_BROADCAST_SCREEN,
  POLLS_SCREEN,
  CREATE_POLL_SCREEN,
  POLL_RESULTS_SCREEN,
  EVENTS_SCREEN,
  CREATE_EVENT_SCREEN,
  EVENT_APPROVAL_SCREEN,
  MODERATION_QUEUE_SCREEN,
  REVIEW_REPORT_SCREEN,
  VISITOR_LOG_SCREEN,
  GUARDS_SCREEN,
  ADD_GUARD_SCREEN,
  GUARD_DETAIL_SCREEN,
  RESIDENTS_DIRECTORY_SCREEN,
  RESIDENT_DETAIL_SCREEN,
  DAILY_HELP_SCREEN,
  ADD_DAILY_HELP_SCREEN,
  HELPER_ACCESS_PASS_SCREEN,
  PROMOTION_BANNER_SCREEN,
  ADD_PROMOTION_BANNER_SCREEN,
  INCIDENT_REPORTS_SCREEN,
  INCIDENT_DETAIL_SCREEN,
  BLOCKLIST_SCREEN,
  ADD_TO_BLOCKLIST_SCREEN,
  HELPER_APPLICATION_SCREEN,
  PROFILE_HUB_SCREEN,
  MY_PROFILE_SCREEN,
  SOCIETY_DETAILS_SCREEN,
  PROFILE_SOCIETY_STRUCTURE_SCREEN,
  DOCUMENTS_VERIFICATION_SCREEN,
  VENDORS_LIST_SCREEN,
} from './url';
import { SCREENPARAMS } from './types';
import SplashScreen from '../screens/SplashScreen/SplashScreen';
import LoginScreen from '../screens/Onboarding/LoginScreens/LoginScreen';
import OtpScreen from '../screens/Onboarding/LoginScreens/OtpScreen';
import SelectSocietyScreen from '../screens/Onboarding/Register/SelectSocietyScreen';
import ProfileScreen from '../screens/Onboarding/ProfileScreen';
import SocietyBasicsScreen from '../screens/Onboarding/Register/SocietyBasicsScreen';
import SocietyAddressScreen from '../screens/Onboarding/Register/SocietyAddressScreen';
import SocietyStructureScreen from '../screens/Onboarding/Register/SocietyStructureScreen';
import SocietyContactScreen from '../screens/Onboarding/Register/SocietyContactScreen';
import SocietyDocumentsScreen from '../screens/Onboarding/Register/SocietyDocumentsScreen';
import RegistrationStepsScreen from '../screens/Onboarding/Register/RegistrationStepsScreen';
import VerificationPendingScreen from '../screens/Onboarding/Register/VerificationPendingScreen';
import BottomTabNavigator from './BottomTabNavigator';
import { NotificationsScreen } from '../screens/Notifications';
import { SosAlertsListScreen, SosMonitorScreen } from '../screens/SosMonitor';
import {
  ApprovalCategoryListScreen,
  ResidentRequestDetailScreen,
  RequestMoreInfoScreen,
  VendorRequestDetailScreen,
  PermissionRequestDetailScreen,
  BookingApprovalDetailScreen,
  LocalBusinessesScreen,
  LocalBusinessDetailScreen,
  VendorsListScreen,
} from '../screens/Approvals';
import {
  ComplaintDetailScreen,
  AssignComplaintScreen,
  UpdateComplaintScreen,
  ComplaintSummaryScreen,
} from '../screens/Complaints';
import {
  DuesByFlatScreen,
  FlatLedgerScreen,
  SendRemindersScreen,
  RecordPaymentScreen,
  AddChargeOrWaiverScreen,
  ExpenseSummaryScreen,
  AddExpenseScreen,
  ExpenseApprovalScreen,
  CreateBillScreen,
  BillsAndPaymentsScreen,
  CreateBillScheduleScreen,
  BillPreviewScreen,
  ReportsSummaryScreen,
  PaymentSuccessScreen,
} from '../screens/Money';
import { NoticesScreen, CreateNoticeScreen } from '../screens/Notices';
import {
  CreateEmergencyBroadcastScreen,
  EmergencyBroadcastScreen,
} from '../screens/EmergencyBroadcast';
import {
  PollsScreen,
  CreatePollScreen,
  PollResultsScreen,
} from '../screens/Polls';
import {
  EventsScreen,
  CreateEventScreen,
  EventApprovalScreen,
} from '../screens/Events';
import {
  ModerationQueueScreen,
  ReviewReportScreen,
} from '../screens/Moderation';
import { VisitorLogScreen } from '../screens/Visitors';
import {
  ResidentsDirectoryScreen,
  ResidentDetailScreen,
} from '../screens/Residents';
import {
  DailyHelpScreen,
  AddDailyHelpScreen,
  HelperAccessPassScreen,
} from '../screens/DailyHelp';
import {
  PromotionBannerScreen,
  AddPromotionBannerScreen,
} from '../screens/PromotionBanner';
import {
  GuardsScreen,
  AddGuardScreen,
  GuardDetailScreen,
} from '../screens/Guards';
import {
  IncidentReportsScreen,
  IncidentDetailScreen,
} from '../screens/Incidents';
import {
  BlocklistScreen,
  AddToBlocklistScreen,
  HelperApplicationScreen,
} from '../screens/Blocklist';
import {
  ProfileHubScreen,
  MyProfileScreen,
  SocietyDetailsScreen,
  ProfileSocietyStructureScreen,
  DocumentsVerificationScreen,
} from '../screens/Profile';

const Stack = createNativeStackNavigator<SCREENPARAMS>();
const linking: LinkingOptions<SCREENPARAMS> = {
  prefixes: ['rwa://', 'https://rwa.app'],
  config: {
    screens: {
      [NOTIFICATIONS_SCREEN]: 'notifications',
      [SOS_MONITOR_SCREEN]: 'sos/:alertId?',
      [VENDOR_REQUEST_DETAIL_SCREEN]: 'vendor-request/:merchantId?',
      [INCIDENT_DETAIL_SCREEN]: 'incident/:incidentId?',
    },
  },
};

const Routes = () => {
  const dispatch = useAppDispatch();
  const [initialRoute, setInitialRoute] = useState<keyof SCREENPARAMS | null>(
    null,
  );

  useEffect(() => {
    let isMounted = true;
    const checkAuthToken = async () => {
      try {
        const token = await AsyncStorage.getItem(RWA_USER_TOKEN_KEY);
        if (
          !token ||
          !token.trim() ||
          token === 'null' ||
          token === 'undefined'
        ) {
          if (isMounted) {
            setInitialRoute(LOGIN_SCREEN);
          }
          return;
        }

        try {
          const progress = await dispatch(fetchOnboardingProgress()).unwrap();
          const { isCompleted, isVerified } =
            resolveOnboardingDestination(progress);
          if (isMounted) {
            setInitialRoute(
              isCompleted && isVerified
                ? MAIN_TAB_NAVIGATOR
                : REGISTRATION_STEPS_SCREEN,
            );
          }
        } catch (err: any) {
          const remainingToken = await AsyncStorage.getItem(RWA_USER_TOKEN_KEY);
          const errMsg = typeof err === 'string' ? err : err?.message || '';
          const isAuthFailure =
            !remainingToken ||
            /token|unauthori|expired|session|forbidden|401|403/i.test(errMsg);
          if (isAuthFailure) {
            await AsyncStorage.removeItem(RWA_USER_TOKEN_KEY);
          }
          if (isMounted) {
            setInitialRoute(LOGIN_SCREEN);
          }
        }
      } catch {
        if (isMounted) {
          setInitialRoute(LOGIN_SCREEN);
        }
      }
    };
    checkAuthToken();
    return () => {
      isMounted = false;
    };
  }, [dispatch]);

  if (!initialRoute) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color={COLORS.darkBtn} />
      </View>
    );
  }

  return (
    <NavigationContainer
      ref={navigationRef}
      linking={linking}
      onReady={flushPendingNotification}
    >
      <Stack.Navigator
        initialRouteName={initialRoute}
        screenOptions={{ gestureEnabled: false }}
      >
        <Stack.Screen
          name={MAIN_TAB_NAVIGATOR}
          component={BottomTabNavigator}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={SPLASH_SCREEN}
          component={SplashScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={LOGIN_SCREEN}
          component={LoginScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={OTP_SCREEN}
          component={OtpScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={SELECT_SOCIETY_SCREEN}
          component={SelectSocietyScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={PROFILE_SCREEN}
          component={ProfileScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={SOCIETY_BASICS_SCREEN}
          component={SocietyBasicsScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={SOCIETY_ADDRESS_SCREEN}
          component={SocietyAddressScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={SOCIETY_STRUCTURE_SCREEN}
          component={SocietyStructureScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={SOCIETY_CONTACT_SCREEN}
          component={SocietyContactScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={SOCIETY_DOCUMENTS_SCREEN}
          component={SocietyDocumentsScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={REGISTRATION_STEPS_SCREEN}
          component={RegistrationStepsScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={VERIFICATION_PENDING_SCREEN}
          component={VerificationPendingScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={NOTIFICATIONS_SCREEN}
          component={NotificationsScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={SOS_ALERTS_LIST_SCREEN}
          component={SosAlertsListScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={SOS_MONITOR_SCREEN}
          component={SosMonitorScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={APPROVAL_CATEGORY_LIST_SCREEN}
          component={ApprovalCategoryListScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={RESIDENT_REQUEST_DETAIL_SCREEN}
          component={ResidentRequestDetailScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={REQUEST_MORE_INFO_SCREEN}
          component={RequestMoreInfoScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={VENDOR_REQUEST_DETAIL_SCREEN}
          component={VendorRequestDetailScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={PERMISSION_REQUEST_DETAIL_SCREEN}
          component={PermissionRequestDetailScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={BOOKING_APPROVAL_DETAIL_SCREEN}
          component={BookingApprovalDetailScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={LOCAL_BUSINESSES_SCREEN}
          component={LocalBusinessesScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={LOCAL_BUSINESS_DETAIL_SCREEN}
          component={LocalBusinessDetailScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={COMPLAINT_DETAIL_SCREEN}
          component={ComplaintDetailScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={ASSIGN_COMPLAINT_SCREEN}
          component={AssignComplaintScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={UPDATE_COMPLAINT_SCREEN}
          component={UpdateComplaintScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={COMPLAINT_SUMMARY_SCREEN}
          component={ComplaintSummaryScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={DUES_BY_FLAT_SCREEN}
          component={DuesByFlatScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={FLAT_LEDGER_SCREEN}
          component={FlatLedgerScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={SEND_REMINDERS_SCREEN}
          component={SendRemindersScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={RECORD_PAYMENT_SCREEN}
          component={RecordPaymentScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={ADD_CHARGE_OR_WAIVER_SCREEN}
          component={AddChargeOrWaiverScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={EXPENSE_SUMMARY_SCREEN}
          component={ExpenseSummaryScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={ADD_EXPENSE_SCREEN}
          component={AddExpenseScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={EXPENSE_APPROVAL_SCREEN}
          component={ExpenseApprovalScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={CREATE_BILL_SCREEN}
          component={CreateBillScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={BILLS_AND_PAYMENTS_SCREEN}
          component={BillsAndPaymentsScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={CREATE_BILL_SCHEDULE_SCREEN}
          component={CreateBillScheduleScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={BILL_PREVIEW_SCREEN}
          component={BillPreviewScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={REPORTS_SUMMARY_SCREEN}
          component={ReportsSummaryScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={PAYMENT_SUCCESS_SCREEN}
          component={PaymentSuccessScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={NOTICES_SCREEN}
          component={NoticesScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={CREATE_NOTICE_SCREEN}
          component={CreateNoticeScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={EMERGENCY_BROADCAST_SCREEN}
          component={EmergencyBroadcastScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={CREATE_EMERGENCY_BROADCAST_SCREEN}
          component={CreateEmergencyBroadcastScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={POLLS_SCREEN}
          component={PollsScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={CREATE_POLL_SCREEN}
          component={CreatePollScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={POLL_RESULTS_SCREEN}
          component={PollResultsScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={EVENTS_SCREEN}
          component={EventsScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={CREATE_EVENT_SCREEN}
          component={CreateEventScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={EVENT_APPROVAL_SCREEN}
          component={EventApprovalScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={MODERATION_QUEUE_SCREEN}
          component={ModerationQueueScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={REVIEW_REPORT_SCREEN}
          component={ReviewReportScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={VISITOR_LOG_SCREEN}
          component={VisitorLogScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={GUARDS_SCREEN}
          component={GuardsScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={ADD_GUARD_SCREEN}
          component={AddGuardScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={GUARD_DETAIL_SCREEN}
          component={GuardDetailScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={INCIDENT_REPORTS_SCREEN}
          component={IncidentReportsScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={INCIDENT_DETAIL_SCREEN}
          component={IncidentDetailScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={BLOCKLIST_SCREEN}
          component={BlocklistScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={ADD_TO_BLOCKLIST_SCREEN}
          component={AddToBlocklistScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={HELPER_APPLICATION_SCREEN}
          component={HelperApplicationScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={RESIDENTS_DIRECTORY_SCREEN}
          component={ResidentsDirectoryScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={RESIDENT_DETAIL_SCREEN}
          component={ResidentDetailScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={DAILY_HELP_SCREEN}
          component={DailyHelpScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={ADD_DAILY_HELP_SCREEN}
          component={AddDailyHelpScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={HELPER_ACCESS_PASS_SCREEN}
          component={HelperAccessPassScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={PROMOTION_BANNER_SCREEN}
          component={PromotionBannerScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={ADD_PROMOTION_BANNER_SCREEN}
          component={AddPromotionBannerScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={PROFILE_HUB_SCREEN}
          component={ProfileHubScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={MY_PROFILE_SCREEN}
          component={MyProfileScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={SOCIETY_DETAILS_SCREEN}
          component={SocietyDetailsScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={PROFILE_SOCIETY_STRUCTURE_SCREEN}
          component={ProfileSocietyStructureScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={DOCUMENTS_VERIFICATION_SCREEN}
          component={DocumentsVerificationScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name={VENDORS_LIST_SCREEN}
          component={VendorsListScreen}
          options={{ headerShown: false }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default Routes;

const styles = StyleSheet.create({
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.white,
  },
});
