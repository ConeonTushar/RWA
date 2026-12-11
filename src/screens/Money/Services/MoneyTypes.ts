export interface FinancialOverviewQuickAction {
  id: number;
  name: string;
  desc: string;
  image?: string;
}

export interface FinancialOverviewBillSummary {
  paid: number;
  pending: number;
  overdue: number;
  cancelled: number;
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

export interface FinancialAdjustmentPayload {
  flatId: number;
  type: string;
  reason: string;
  amount: number;
  note: string;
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
}
