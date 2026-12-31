export type FlatPaymentStatus =
  | 'Paid'
  | 'Part paid'
  | 'Due'
  | 'Overdue'
  | 'Cancelled'
  | 'Pending';

export interface MoneyStatItem {
  id: string;
  title?: string;
  label?: string;
  value: number | string;
  formattedValue?: string;
  iconName?: string;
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

export interface MoneyQuickActionItem {
  id: string;
  title: string;
  subtitle: string;
  iconName?: string;
  iconColor?: string;
  iconBgColor?: string;
  borderColor?: string;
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
