export const HOME_SCREEN_API_URLS = {
  DASHBOARD: 'dashboard',
  RECENT_ACTIVITY: (page = 1, limit = 10, type = 'all') =>
    `dashboard/recent-activity?page=${page}&limit=${limit}&type=${type}`,
};
