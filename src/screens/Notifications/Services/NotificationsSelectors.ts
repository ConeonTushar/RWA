import { RootState } from '../../../stores/Store';

export const selectNotifications = (state: RootState) =>
  state.notifications.items;

export const selectNotificationsPagination = (state: RootState) =>
  state.notifications.pagination;

export const selectNotificationCounts = (state: RootState) =>
  state.notifications.counts;

export const selectSelectedNotification = (state: RootState) =>
  state.notifications.selectedNotification;

export const selectNotificationsLoading = (state: RootState) =>
  state.notifications.listLoading;

export const selectNotificationsLoadingMore = (state: RootState) =>
  state.notifications.loadingMore;

export const selectNotificationsActionLoading = (state: RootState) =>
  state.notifications.actionLoading;

export const selectNotificationsError = (state: RootState) =>
  state.notifications.error;
