import React from 'react';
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
  INCIDENT_REPORTS_SCREEN,
  INCIDENT_DETAIL_SCREEN,
  BLOCKLIST_SCREEN,
  ADD_TO_BLOCKLIST_SCREEN,
  HELPER_APPLICATION_SCREEN,
  RESIDENTS_DIRECTORY_SCREEN,
  RESIDENT_DETAIL_SCREEN,
  DAILY_HELP_SCREEN,
  ADD_DAILY_HELP_SCREEN,
  HELPER_ACCESS_PASS_SCREEN,
  PROMOTION_BANNER_SCREEN,
  ADD_PROMOTION_BANNER_SCREEN,
  PROFILE_HUB_SCREEN,
  MY_PROFILE_SCREEN,
  SOCIETY_DETAILS_SCREEN,
  PROFILE_SOCIETY_STRUCTURE_SCREEN,
  DOCUMENTS_VERIFICATION_SCREEN,
  VENDORS_LIST_SCREEN,
} from './url';
import type { ApprovalItemData } from '../components/approvals';
import type { ComplaintItemData } from '../components/complaints';
import type { ExpenseRecordItem, FlatDueItem } from '../components/money';
import type {
  NoticeDetailModalData,
  NoticeItemData,
} from '../components/notices';
import type { PollItemData } from '../components/polls';
import type { EventItemData } from '../components/events';
import type { ModerationItemData } from '../components/moderation';
import type { GuardItemData } from '../components/guards';
import type { GuardDetailData } from '../screens/Guards/Services/GuardsTypes';
import type { IncidentItemData } from '../components/incidents';
import type {
  BlocklistEntryData,
  HelperApplicationData,
} from '../components/blocklist';
import type { ResidentItemData } from '../components/residents';
import type { DailyHelpItemData } from '../components/dailyHelp';
import type { PromotionBannerItem } from '../screens/PromotionBanner';
import type {
  BillRuleItem,
  CreateBillRulePayload,
} from '../screens/Money/Services/MoneyTypes';

export interface RequestMoreInfoScreenParams {
  item?: ApprovalItemData;
  mode?: 'request_info' | 'reject';
  title?: string;
  buttonLabel?: string;
}

export type SCREENPARAMS = {
  [SPLASH_SCREEN]: undefined;
  [LOGIN_SCREEN]: undefined;
  [OTP_SCREEN]: { mobile: string; otp?: string | number };
  [SELECT_SOCIETY_SCREEN]: undefined;
  [PROFILE_SCREEN]: { fromProfile?: boolean } | undefined;
  [SOCIETY_BASICS_SCREEN]:
    | { societyId?: number | string; fromProfile?: boolean }
    | undefined;
  [SOCIETY_ADDRESS_SCREEN]:
    | { societyId?: number | string; fromProfile?: boolean }
    | undefined;
  [SOCIETY_STRUCTURE_SCREEN]:
    | { societyId?: number | string; fromProfile?: boolean }
    | undefined;
  [SOCIETY_CONTACT_SCREEN]:
    | { societyId?: number | string; fromProfile?: boolean }
    | undefined;
  [SOCIETY_DOCUMENTS_SCREEN]: { societyId?: number | string } | undefined;
  [REGISTRATION_STEPS_SCREEN]:
    | { societyId?: number | string; viewSteps?: boolean }
    | undefined;
  [VERIFICATION_PENDING_SCREEN]:
    | { societyId?: number | string }
    | undefined;
  [MAIN_TAB_NAVIGATOR]: undefined;
  [NOTIFICATIONS_SCREEN]: undefined;
  [SOS_ALERTS_LIST_SCREEN]: undefined;
  [SOS_MONITOR_SCREEN]: { alertId?: string | number } | undefined;
  [APPROVAL_CATEGORY_LIST_SCREEN]:
    | {
        category?: 'residents' | 'permissions' | 'vendors';
        title?: string;
        items?: ApprovalItemData[];
      }
    | undefined;
  [RESIDENT_REQUEST_DETAIL_SCREEN]: { item?: ApprovalItemData } | undefined;
  [REQUEST_MORE_INFO_SCREEN]: RequestMoreInfoScreenParams | undefined;
  [VENDOR_REQUEST_DETAIL_SCREEN]:
    | { item?: ApprovalItemData; merchantId?: string | number }
    | undefined;
  [PERMISSION_REQUEST_DETAIL_SCREEN]: { item?: ApprovalItemData } | undefined;
  [BOOKING_APPROVAL_DETAIL_SCREEN]: { item?: ApprovalItemData } | undefined;
  [LOCAL_BUSINESSES_SCREEN]: undefined;
  [LOCAL_BUSINESS_DETAIL_SCREEN]:
    | { businessId: number | string; business?: any }
    | undefined;
  [COMPLAINT_DETAIL_SCREEN]: { item?: ComplaintItemData } | undefined;
  [ASSIGN_COMPLAINT_SCREEN]: { item?: ComplaintItemData } | undefined;
  [UPDATE_COMPLAINT_SCREEN]: { item?: ComplaintItemData } | undefined;
  [COMPLAINT_SUMMARY_SCREEN]: undefined;
  [DUES_BY_FLAT_SCREEN]: undefined;
  [FLAT_LEDGER_SCREEN]: { flat?: FlatDueItem } | undefined;
  [SEND_REMINDERS_SCREEN]:
    | { selectedCount?: number; overdueCount?: number; flatIds?: number[] }
    | undefined;
  [RECORD_PAYMENT_SCREEN]: { flat?: FlatDueItem } | undefined;
  [ADD_CHARGE_OR_WAIVER_SCREEN]: { flat?: FlatDueItem } | undefined;
  [EXPENSE_SUMMARY_SCREEN]: undefined;
  [ADD_EXPENSE_SCREEN]: undefined;
  [EXPENSE_APPROVAL_SCREEN]:
    | { expense?: ExpenseRecordItem; expenseId?: number | string }
    | undefined;
  [CREATE_BILL_SCREEN]: { billRule?: BillRuleItem } | undefined;
  [BILLS_AND_PAYMENTS_SCREEN]: undefined;
  [CREATE_BILL_SCHEDULE_SCREEN]:
    | {
        billTitle: string;
        billType: string;
        amount: string;
        billingScope: string;
        block?: string;
        flatNumber?: string;
        description?: string;
      }
    | undefined;
  [BILL_PREVIEW_SCREEN]:
    | {
        billRuleId?: number;
        billRulePayload?: CreateBillRulePayload;
        billTitle?: string;
        billType?: string;
        amount?: string;
        billingScope?: string;
        block?: string;
        flatNumber?: string;
        description?: string;
        billDate?: string;
        dueDate?: string;
        gracePeriod?: string;
        lateFeeType?: string;
        lateFeeAmount?: string;
        lateFeeStarts?: string;
        repeatBill?: string;
        repeatFrequency?: string;
        repeatUntil?: string;
        status?: string;
      }
    | undefined;
  [REPORTS_SUMMARY_SCREEN]: undefined;
  [PAYMENT_SUCCESS_SCREEN]:
    | {
        amount?: string;
        subtitle?: string;
        transactionId?: string;
        paymentDate?: string;
        paymentMethod?: string;
        status?: string;
      }
    | undefined;
  [NOTICES_SCREEN]: undefined;
  [CREATE_NOTICE_SCREEN]:
    | {
        notice?: NoticeDetailModalData;
        onCreateNotice?: (notice: NoticeItemData) => void;
        onUpdateNotice?: (notice: NoticeDetailModalData) => void;
      }
    | undefined;
  [EMERGENCY_BROADCAST_SCREEN]: undefined;
  [CREATE_EMERGENCY_BROADCAST_SCREEN]: undefined;
  [POLLS_SCREEN]: undefined;
  [CREATE_POLL_SCREEN]:
    | { onCreatePoll?: (poll: PollItemData) => void }
    | undefined;
  [POLL_RESULTS_SCREEN]:
    | { pollId?: string | number; poll?: PollItemData }
    | undefined;
  [EVENTS_SCREEN]: undefined;
  [CREATE_EVENT_SCREEN]:
    | {
        onCreateEvent?: (event: EventItemData) => void;
        eventToEdit?: EventItemData;
        onUpdateEvent?: () => void;
      }
    | undefined;
  [EVENT_APPROVAL_SCREEN]: {
    event: EventItemData;
    onActionComplete?: () => void;
  };
  [MODERATION_QUEUE_SCREEN]: undefined;
  [REVIEW_REPORT_SCREEN]:
    | {
        item?: ModerationItemData;
        onResolveReport?: (reportId: string, notes?: string) => void;
      }
    | undefined;
  [VISITOR_LOG_SCREEN]: undefined;
  [GUARDS_SCREEN]: undefined;
  [ADD_GUARD_SCREEN]:
    | {
        onAddGuard?: (guard: GuardItemData) => void;
        guardDetail?: GuardDetailData;
      }
    | undefined;
  [GUARD_DETAIL_SCREEN]:
    | { guard?: GuardItemData; guardId?: number | string }
    | undefined;
  [INCIDENT_REPORTS_SCREEN]: undefined;
  [INCIDENT_DETAIL_SCREEN]:
    | {
        incident?: IncidentItemData;
        incidentId?: number | string;
        onCloseIncident?: (id: string, outcome: string, note: string) => void;
      }
    | undefined;
  [BLOCKLIST_SCREEN]: undefined;
  [ADD_TO_BLOCKLIST_SCREEN]:
    | { onAddEntry?: (entry: BlocklistEntryData) => void }
    | undefined;
  [HELPER_APPLICATION_SCREEN]:
    | {
        assignmentId?: number | string;
        application?: HelperApplicationData;
      }
    | undefined;
  [RESIDENTS_DIRECTORY_SCREEN]: undefined;
  [RESIDENT_DETAIL_SCREEN]: { resident?: ResidentItemData } | undefined;
  [DAILY_HELP_SCREEN]: undefined;
  [ADD_DAILY_HELP_SCREEN]:
    | { onAddHelper?: (helper: DailyHelpItemData) => void }
    | undefined;
  [HELPER_ACCESS_PASS_SCREEN]:
    | {
        assignmentId?: number | string;
        passData?: {
          name: string;
          role: string;
          helperId: string;
          societyName: string;
          workingDays: string;
          statusText?: string;
          profileImage?: string;
          qrToken?: string | null;
          passNumber?: string;
          application?: HelperApplicationData;
        };
      }
    | undefined;
  [PROMOTION_BANNER_SCREEN]: undefined;
  [ADD_PROMOTION_BANNER_SCREEN]:
    | {
        banner?: PromotionBannerItem;
        onAddBanner?: (banner: PromotionBannerItem) => void;
      }
    | undefined;
  [PROFILE_HUB_SCREEN]: undefined;
  [MY_PROFILE_SCREEN]: undefined;
  [SOCIETY_DETAILS_SCREEN]: undefined;
  [PROFILE_SOCIETY_STRUCTURE_SCREEN]: undefined;
  [DOCUMENTS_VERIFICATION_SCREEN]: undefined;
  [VENDORS_LIST_SCREEN]: undefined;
};

export const navigationRef: any = React.createRef();
