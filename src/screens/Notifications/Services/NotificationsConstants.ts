export const NOTIFICATIONS_API_URLS = {
  LIST: '/notifications',
  COUNTS: '/notifications/counts',
  BY_ID: (notificationId: string | number) => `/notifications/${notificationId}`,
  MARK_READ: (notificationId: string | number) =>
    `/notifications/${notificationId}/read`,
  MARK_ALL_READ: '/notifications/read-all',
} as const;
