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

export interface FlatLedgerSummary {
  totalBilled: number;
  totalPaid: number;
  totalDue: number;
}

export interface FlatLedgerTransaction {
  billId: number;
  billNo: string;
  billTitle: string;
  billingMonth: string;
  issueDate: string;
  dueDate: string;
  totalAmount: number;
  paidAmount: number;
  dueAmount: number;
  status: string;
}

export interface FlatLedgerResponseData {
  flatId: number;
  flatNumber: string;
  summary: FlatLedgerSummary;
  transactions: FlatLedgerTransaction[];
  pagination: DuesByFlatPagination;
}

export interface FetchFlatLedgerParams {
  flatId: number | string;
  fromMonth: string;
  toMonth: string;
  page?: number;
  limit?: number;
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
}
