export type NotificationCategoryType = 'emergency' | 'request' | 'general';

export type NotificationSection = 'TODAY' | 'YESTERDAY' | 'EARLIER';

export interface NotificationApiItem {
  id?: string | number;
  _id?: string | number;
  title?: string;
  subject?: string;
  body?: string;
  message?: string;
  description?: string;
  type?: string;
  category?: string;
  isRead?: boolean;
  is_read?: boolean;
  read?: boolean;
  createdAt?: string;
  created_at?: string;
  timestamp?: string;
  badge?: string;
  priority?: string;
  deepLink?: string;
  deeplink?: string;
  screen?: string;
  targetScreen?: string;
  data?: Record<string, any>;
  [key: string]: any;
}

export interface NotificationCounts {
  unread: number;
  total: number;
  emergency?: number;
}

export interface NotificationsPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface FetchNotificationsParams {
  page?: number;
  limit?: number;
  append?: boolean;
}

export interface NotificationsState {
  items: NotificationApiItem[];
  pagination: NotificationsPagination | null;
  counts: NotificationCounts;
  selectedNotification: NotificationApiItem | null;
  listLoading: boolean;
  loadingMore: boolean;
  countsLoading: boolean;
  detailLoading: boolean;
  actionLoading: boolean;
  error: string | null;
}
