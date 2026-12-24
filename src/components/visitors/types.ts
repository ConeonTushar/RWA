export type VisitorLogTab = 'inside' | 'expected' | 'waiting';

export type InsideCategoryFilter = 'all' | 'guests' | 'deliveries' | 'daily_help';

export type VisitorBadgeStatus = 'Inside' | 'Exited' | 'Expected' | 'Waiting';

export interface VisitorItemData {
  id: string;
  visitLogId?: number | string;
  name: string;
  flat: string;
  visitorType: 'Guest' | 'Delivery' | 'Daily help';
  guardName: string;
  entryTime: string;
  exitTime?: string;
  timeInside?: string;
  status: VisitorBadgeStatus;
  logTab: VisitorLogTab;
  avatarUrl?: string;
  mobileNumber?: string;
  purpose?: string;
  vehicleNumber?: string;
  vehicleType?: string;
  notes?: string;
  approvalStatus?: string;
}
