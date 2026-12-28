export type FlatPaymentStatus =
  | 'Paid'
  | 'Part paid'
  | 'Due'
  | 'Overdue'
  | 'Cancelled'
  | 'Pending';

export interface MoneyStatItem {
  id: string;
  label: string;
  value: string;
}

export interface MoneyQuickActionItem {
  id: string;
  title: string;
  subtitle: string;
  iconName?: string;
  image?: string;
  onPress?: () => void;
}

export interface FlatDueItem {
  id: string;
  flatNumber: string;
  residentName: string;
  status: FlatPaymentStatus;
  statusBackgroundColor?: string;
  statusTextColor?: string;
  amountDue: string;
  outstandingLabel: string;
  outstandingLabelTextColor?: string;
  isOverdue?: boolean;
  vehicleNumber?: string;
}

export interface MonthlyLedgerOutstandingDetail {
  title: string;
  type?: string;
  status?: string;
  amount: string;
  date: string;
}

export interface MonthlyLedgerEntry {
  id: string;
  month: string;
  status?: FlatPaymentStatus;
  statusId?: number | string;
  maintenanceCharge: string;
  paymentReceived: string;
  balanceLabel: string;
  balanceAmount: string;
  outstandingDetails?: MonthlyLedgerOutstandingDetail[];
}

export type ExpenseStatus = 'Pending' | 'Approved' | 'Rejected';

export interface ExpenseRecordItem {
  id: string;
  title: string;
  category: string;
  billDate: string;
  amount: string;
  status: ExpenseStatus;
  paidTo: string;
  paymentMode: string;
  submittedBy: string;
  invoiceName?: string;
}
