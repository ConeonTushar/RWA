export interface FinancialOverviewQuickAction {
  id: number;
  name: string;
  desc: string;
  image?: string;
  iconColor?: string;
  iconBgColor?: string;
  borderColor?: string;
}

export interface FinancialOverviewBillSummary {
  paid: number;
  pending: number;
  overdue: number;
  cancelled: number;
}

export interface FinancialOverviewStatistic {
  id: string;
  title: string;
  value: number | string;
  formattedValue?: string;
  iconName?: string;
  icon?: string;
  iconColor?: string;
  iconBgColor?: string;
  textColor?: string;
  backgroundColor?: string;
  borderColor?: string;
  gradientColors?: string[];
  action?: {
    type?: string;
    screen?: string;
  };
}

export interface FinancialOverviewData {
  reportingPeriod: string;
  totalBills: number;
  totalAmount: number;
  collectedAmount: number;
  pendingAmount: number;
  overdueAmount: number;
  paidBills?: number;
  pendingBills?: number;
  overdueBills?: number;
  overdueFlats?: number;
  expenseThisMonth?: number;
  collectionPercentage: number;
  billSummary?: FinancialOverviewBillSummary;
  statistics?: FinancialOverviewStatistic[];
  quickActions?: FinancialOverviewQuickAction[];
}

export interface DuesByFlatFilters {
  search: string;
  status: string;
  reportingPeriod: string;
}

export interface DuesByFlatApiItem {
  flatId?: number;
  flatNumber?: string;
  flatName?: string;
  memberName?: string;
  residentName?: string;
  totalBills: number;
  totalAmount: number;
  collectedAmount: number;
  pendingAmount: number;
  overdueAmount: number;
  outstandingAmount?: number;
  outstandingLabel?: string;
  outstandingLabelTextColor?: string;
  latestDueDate?: string;
  status?: string;
  statusBackgroundColor?: string;
  statusTextColor?: string;
}

export interface DuesByFlatPagination {
  page: number;
  limit: number;
  totalRecords: number;
  totalPages: number;
}

export interface DuesByFlatResponseData {
  filters?: DuesByFlatFilters;
  dues: DuesByFlatApiItem[];
  pagination: DuesByFlatPagination;
}

export interface FetchDuesByFlatParams {
  search?: string;
  status?: string;
  reportingPeriod: string;
  page?: number;
  limit?: number;
}

export interface FlatLedgerFlatInfo {
  flatId: number;
  flatNumber: string;
  residentName: string;
  paymentStatus: string;
  paymentStatusId: number;
}

export interface FlatLedgerOutstandingDetail {
  title: string;
  reason?: string;
  amount: number;
  date: string;
  status?: string;
}

export interface FlatLedgerMonthlyItem {
  month: string;
  status: string;
  statusId: number;
  maintenanceCharge: number;
  paymentReceived: number;
  balance: number;
  outstandingDetails?: FlatLedgerOutstandingDetail[];
  runningBalance?: number;
}

export interface FlatLedgerPagination {
  currentPage: number;
  limit: number;
  totalRecords: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface FlatLedgerResponseData {
  flat: FlatLedgerFlatInfo;
  outstandingBalance: number;
  monthlyLedger: FlatLedgerMonthlyItem[];
  runningBalance: number;
  pagination: FlatLedgerPagination;
}

export interface FetchFlatLedgerParams {
  flatId: number | string;
  page?: number;
  limit?: number;
}

export interface RecordPaymentPayload {
  flatId: number;
  amount: number;
  paymentMode: string;
  referenceNo: string | null;
  paymentDate: string;
}

export interface ChargeWaiverReasonItem {
  id: string | number;
  name: string;
}

export interface ChargeWaiverReasonsData {
  availableTypes: ChargeWaiverReasonItem[];
  chargeReasons: ChargeWaiverReasonItem[];
  waiverReasons: ChargeWaiverReasonItem[];
}
export interface ExpenseAttachment {
  id: number;
  expenseId: number;
  fileUrl: string;
  fileName: string;
  fileType: string;
}

export interface AddExpenseResponseData {
  id: number;
  societyId: number;
  categoryId: number;
  categoryName: string;
  expenseNo: string;
  title: string;
  vendorName: string;
  amount: number;
  expenseDate: string;
  description: string;
  status: string;
  createdBy: number;
  attachments: ExpenseAttachment[];
}

export interface FinancialAdjustmentPayload {
  flatId: number;
  type: string;
  reason: string;
  amount: number;
  note: string;
}

export interface ExpenseInvoiceFile {
  uri: string;
  type?: string;
  name?: string;
}

export interface ExpenseCategoryItem {
  id: number | string;
  name: string;
}

export interface ExpenseSummaryReportingPeriod {
  month: number;
  year: number;
  label: string;
}

export interface ExpenseSummaryTotals {
  thisMonth: number;
  pending: number;
}

export interface ExpenseSummaryItem {
  id: number;
  title: string;
  categoryName: string;
  expenseDate: string;
  expenseDateLabel: string;
  status: string;
  amount: number;
}

export interface ExpenseSummaryResponseData {
  reportingPeriod: ExpenseSummaryReportingPeriod;
  summary: ExpenseSummaryTotals;
  expenses: ExpenseSummaryItem[];
}

export interface FetchExpenseSummaryParams {
  month: number;
  year: number;
}

export interface ReportsSummaryPeriod {
  month: number;
  year: number;
}

export interface ReportsSummaryFinancial {
  billed: number;
  collected: number;
}

export interface ReportsSummaryDefaulter {
  flatId: number;
  tower?: string;
  flatNo?: string;
  flatNumber?: string;
  outstandingAmount: number;
}

export interface ReportsSummaryExpenseCategory {
  categoryId: number;
  categoryName: string;
  totalAmount: number;
  percentage: number;
}

export interface ReportsSummaryComplaints {
  open: number;
  resolved: number;
  averageResolutionDays: number;
}

export interface ReportsSummaryResponseData {
  reportingPeriod: ReportsSummaryPeriod;
  financialSummary: ReportsSummaryFinancial;
  topDefaulters: ReportsSummaryDefaulter[];
  expensesByCategory: ReportsSummaryExpenseCategory[];
  complaints: ReportsSummaryComplaints;
}

export interface FetchReportsSummaryParams {
  month: number;
  year: number;
}

export interface ExpenseApprovalSubmittedBy {
  memberId: number;
  name: string;
  role: string;
}

export interface ExpenseApprovalDetails {
  expenseTitle: string;
  categoryId: number;
  categoryName: string;
  amount: number;
  paidTo: string;
  billDate: string;
  paymentMode: string;
  paymentModeLabel?: string;
  submittedBy?: ExpenseApprovalSubmittedBy;
}

export interface ExpenseApprovalAttachment {
  id: number;
  fileName: string;
  fileUrl: string;
  fileType: string;
  documentType?: string;
  createdAt?: string;
}

export interface ExpenseApprovalProgressItem {
  id: string;
  title: string;
  description: string;
  status: string;
  actedBy?: ExpenseApprovalSubmittedBy | null;
  remarks?: string | null;
  actedAt?: string | null;
}

export interface ExpenseApprovalAvailableActions {
  canApprove: boolean;
  canReject: boolean;
  canViewAttachments: boolean;
}

export interface ExpenseApprovalDetailData {
  id: number;
  expenseNo: string;
  expenseAmount: number;
  expenseTitle: string;
  submittedAt: string;
  status: string;
  expenseDetails: ExpenseApprovalDetails;
  attachments: ExpenseApprovalAttachment[];
  approvalProgress: ExpenseApprovalProgressItem[];
  availableActions: ExpenseApprovalAvailableActions;
}

export type ExpenseApprovalActionStatus = 'approved' | 'rejected';

export interface UpdateExpenseStatusPayload {
  expenseId: number | string;
  status: ExpenseApprovalActionStatus;
  remarks?: string;
}

export interface AddExpensePayload {
  categoryId: string | number;
  title: string;
  paymentMode: string;
  vendorName: string;
  amount: number | string;
  expenseDate: string;
  description: string;
  status?: string;
  invoice?: ExpenseInvoiceFile | null;
}

export interface ReminderAudienceOptionApi {
  id?: string;
  value?: string;
  key?: string;
  title?: string;
  label?: string;
  subtitle?: string;
  description?: string;
  overdueFlatsCount?: number;
  count?: number;
}

export interface ReminderTemplateApi {
  id?: string;
  key?: string;
  value?: string;
  label?: string;
  title?: string;
  name?: string;
  message?: string;
  body?: string;
  previewBody?: string;
}

export interface ReminderChannelApi {
  id?: string;
  key?: string;
  label?: string;
  name?: string;
  enabled?: boolean;
  defaultEnabled?: boolean;
}

export interface ReminderOptionsData {
  audienceOptions?: ReminderAudienceOptionApi[];
  overdueFlatsCount?: number;
  templates?: ReminderTemplateApi[];
  channels?: ReminderChannelApi[] | Record<string, boolean>;
  scheduleOptions?: Array<{ id?: string; value?: string; label?: string } | string>;
}

export interface SendRemindersPayload {
  audience: 'selected_flats' | 'all_overdue_flats';
  flat_ids?: number[];
  template: string;
  message: string;
  channels: {
    push: boolean;
    sms: boolean;
    whatsapp: boolean;
  };
  schedule_type: 'now' | 'schedule';
  scheduled_at?: string;
}

export interface FetchBillRulesParams {
  search?: string;
  status?: string;
  page?: number;
  limit?: number;
}

export interface BillRuleBillingDetails {
  billingMonth?: string | null;
  billDate?: string | null;
  dueDate?: string | null;
  gracePeriodDays?: number | null;
  gracePeriodLabel?: string | null;
  lateFeeType?: string | null;
  lateFeeAmount?: number | null;
  lateFeeAmountLabel?: string | null;
  applyLateFeeOn?: string | null;
  lateFeeStarts?: string | null;
  description?: string | null;
}

export interface BillRuleRecurringSettings {
  repeatBill?: string | null;
  isRecurring?: boolean;
  repeatFrequency?: string | null;
  repeatUntil?: string | null;
  repeatUntilType?: string | null;
  repeatEndDate?: string | null;
}

export interface BillRuleItem {
  id: number;
  societyId?: number;
  billTitle: string;
  billType: string;
  billTypeLabel?: string | null;
  amount: number;
  amountPerFlatLabel?: string | null;
  billingScope: string;
  scopeLabel?: string | null;
  blockName?: string | null;
  flatMappingId?: number | null;
  flatNumber?: string | null;
  description?: string | null;
  billingMonth?: string | null;
  billDate?: string | null;
  dueDate?: string | null;
  gracePeriodDays?: number | null;
  lateFeeType?: string | null;
  lateFeeAmount?: number | null;
  applyLateFeeOn?: string | null;
  isRecurring?: boolean;
  repeatFrequency?: string | null;
  repeatUntilType?: string | null;
  repeatEndDate?: string | null;
  billingDetails?: BillRuleBillingDetails | null;
  recurringSettings?: BillRuleRecurringSettings | null;
  status?: string;
  statusLabel?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface BillRulesResponseData {
  billRules: BillRuleItem[];
  pagination?: DuesByFlatPagination | null;
}

export interface CreateBillRulePayload {
  billTitle: string;
  billType: string;
  amount: number;
  billingScope: 'entire_society' | 'block' | 'individual';
  blockName?: string;
  flatMappingId?: number;
  description?: string;
  billingMonth: string;
  billDate: string;
  dueDate: string;
  gracePeriodDays?: number;
  lateFeeType?: string;
  lateFeeAmount?: number;
  applyLateFeeOn?: string;
  isRecurring?: boolean;
  repeatFrequency?: string;
  repeatUntilType?: string;
  repeatEndDate?: string;
  status?: 'active' | 'inactive';
}

export interface UpdateBillRulePayload {
  id: number | string;
  data: Partial<CreateBillRulePayload>;
}

export interface MoneyState {
  loading: boolean;
  error: string | null;
  overview: FinancialOverviewData | null;
  duesLoading: boolean;
  duesLoadingMore: boolean;
  duesError: string | null;
  duesFlats: DuesByFlatApiItem[];
  duesPagination: DuesByFlatPagination | null;
  ledgerLoading: boolean;
  ledgerLoadingMore: boolean;
  ledgerError: string | null;
  flatLedger: FlatLedgerResponseData | null;
  recordingPayment: boolean;
  recordPaymentError: string | null;
  chargeWaiverReasons: ChargeWaiverReasonsData | null;
  chargeWaiverReasonsLoading: boolean;
  chargeWaiverReasonsError: string | null;
  creatingAdjustment: boolean;
  createAdjustmentError: string | null;
  addingExpense: boolean;
  addExpenseError: string | null;
  expenseCategories: ExpenseCategoryItem[];
  expenseCategoriesLoading: boolean;
  expenseCategoriesError: string | null;
  expenseSummary: ExpenseSummaryResponseData | null;
  expenseSummaryLoading: boolean;
  expenseSummaryError: string | null;
  expenseApprovalDetail: ExpenseApprovalDetailData | null;
  expenseApprovalDetailLoading: boolean;
  expenseApprovalDetailError: string | null;
  updatingExpenseStatus: boolean;
  updateExpenseStatusError: string | null;
  reportsSummary: ReportsSummaryResponseData | null;
  reportsSummaryLoading: boolean;
  reportsSummaryError: string | null;
  reminderOptions: ReminderOptionsData | null;
  reminderOptionsLoading: boolean;
  reminderOptionsError: string | null;
  sendingReminders: boolean;
  sendRemindersError: string | null;
  billRules: BillRuleItem[];
  billRulesLoading: boolean;
  billRulesError: string | null;
  billRulesPagination: DuesByFlatPagination | null;
  billRuleDetail: BillRuleItem | null;
  billRuleDetailLoading: boolean;
  billRuleDetailError: string | null;
  creatingBillRule: boolean;
  createBillRuleError: string | null;
  updatingBillRule: boolean;
  updateBillRuleError: string | null;
  deletingBillRule: boolean;
  deleteBillRuleError: string | null;
  deletingFlatBill: boolean;
  deleteFlatBillError: string | null;
}
