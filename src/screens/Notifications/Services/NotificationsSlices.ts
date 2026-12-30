import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { getData, patchData } from '../../../services/httpServices';
import { NOTIFICATIONS_API_URLS } from './NotificationsConstants';
import {
  FetchNotificationsParams,
  NotificationApiItem,
  NotificationCounts,
  NotificationsPagination,
  NotificationsState,
} from './NotificationsTypes';

const initialState: NotificationsState = {
  items: [],
  pagination: null,
  counts: {
    unread: 0,
    total: 0,
  },
  selectedNotification: null,
  listLoading: false,
  loadingMore: false,
  countsLoading: false,
  detailLoading: false,
  actionLoading: false,
  error: null,
};

const isErrorResponse = (result: any): string | null => {
  if (typeof result === 'string') {
    return result;
  }
  if (result?.status === false || result?.success === false) {
    return result?.message || 'Request failed';
  }
  return null;
};

const extractItemId = (item: NotificationApiItem): string =>
  String(item.id ?? item._id ?? '');

const isItemRead = (item: NotificationApiItem): boolean =>
  Boolean(item.isRead ?? item.is_read ?? item.read);

const markItemReadFields = (
  item: NotificationApiItem,
): NotificationApiItem => ({
  ...item,
  isRead: true,
  is_read: true,
  read: true,
});

export const fetchNotifications = createAsyncThunk(
  'notifications/fetchList',
  async (params: FetchNotificationsParams = {}, { rejectWithValue }) => {
    try {
      const page = params.page ?? 1;
      const limit = params.limit ?? 20;
      const result = await getData({
        url: NOTIFICATIONS_API_URLS.LIST,
        params: { page, limit },
      });

      const err = isErrorResponse(result);
      if (err) {
        return rejectWithValue(err);
      }

      const payload = result?.data ?? result;
      const list: NotificationApiItem[] = Array.isArray(payload)
        ? payload
        : Array.isArray(payload?.notifications)
          ? payload.notifications
          : Array.isArray(payload?.items)
            ? payload.items
            : Array.isArray(payload?.rows)
              ? payload.rows
              : [];

      const rawPagination = payload?.pagination ?? result?.pagination ?? null;
      const total =
        Number(
          rawPagination?.total ??
            rawPagination?.totalCount ??
            payload?.total ??
            list.length,
        ) || list.length;
      const resolvedLimit =
        Number(rawPagination?.limit ?? payload?.limit ?? limit) || limit;
      const totalPages =
        Number(
          rawPagination?.totalPages ??
            rawPagination?.total_pages ??
            Math.max(1, Math.ceil(total / resolvedLimit)),
        ) || 1;

      const pagination: NotificationsPagination = {
        page: Number(rawPagination?.page ?? payload?.page ?? page) || page,
        limit: resolvedLimit,
        total,
        totalPages,
      };

      return {
        items: list,
        pagination,
        append: Boolean(params.append) && page > 1,
      };
    } catch (error: any) {
      return rejectWithValue(
        error?.message || 'Failed to fetch notifications',
      );
    }
  },
);

export const fetchNotificationCounts = createAsyncThunk(
  'notifications/fetchCounts',
  async (_, { rejectWithValue }) => {
    try {
      const result = await getData({
        url: NOTIFICATIONS_API_URLS.COUNTS,
      });

      const err = isErrorResponse(result);
      if (err) {
        return rejectWithValue(err);
      }

      const payload = result?.data ?? result ?? {};
      const counts: NotificationCounts = {
        unread: Number(
          payload.unread ?? payload.unreadCount ?? payload.unread_count ?? 0,
        ),
        total: Number(
          payload.total ?? payload.totalCount ?? payload.total_count ?? 0,
        ),
        ...(payload.emergency !== undefined ||
        payload.emergencyCount !== undefined
          ? {
              emergency: Number(
                payload.emergency ?? payload.emergencyCount ?? 0,
              ),
            }
          : {}),
      };

      return counts;
    } catch (error: any) {
      return rejectWithValue(
        error?.message || 'Failed to fetch notification counts',
      );
    }
  },
);

export const fetchNotificationById = createAsyncThunk(
  'notifications/fetchById',
  async (notificationId: string | number, { rejectWithValue }) => {
    try {
      const result = await getData({
        url: NOTIFICATIONS_API_URLS.BY_ID(notificationId),
      });

      const err = isErrorResponse(result);
      if (err) {
        return rejectWithValue(err);
      }

      const payload = result?.data?.notification ?? result?.data ?? result;
      return payload as NotificationApiItem;
    } catch (error: any) {
      return rejectWithValue(
        error?.message || 'Failed to fetch notification details',
      );
    }
  },
);

export const markNotificationAsRead = createAsyncThunk(
  'notifications/markRead',
  async (notificationId: string | number, { rejectWithValue }) => {
    try {
      const result = await patchData({
        url: NOTIFICATIONS_API_URLS.MARK_READ(notificationId),
        body: {},
      });

      const err = isErrorResponse(result);
      if (err) {
        return rejectWithValue(err);
      }

      return String(notificationId);
    } catch (error: any) {
      return rejectWithValue(
        error?.message || 'Failed to mark notification as read',
      );
    }
  },
);

export const markAllNotificationsAsRead = createAsyncThunk(
  'notifications/markAllRead',
  async (_, { rejectWithValue }) => {
    try {
      const result = await patchData({
        url: NOTIFICATIONS_API_URLS.MARK_ALL_READ,
        body: {},
      });

      const err = isErrorResponse(result);
      if (err) {
        return rejectWithValue(err);
      }

      return true;
    } catch (error: any) {
      return rejectWithValue(
        error?.message || 'Failed to mark all notifications as read',
      );
    }
  },
);

const notificationsSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    clearSelectedNotification: state => {
      state.selectedNotification = null;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchNotifications.pending, (state, action) => {
        const isAppend =
          Boolean(action.meta.arg?.append) && (action.meta.arg?.page ?? 1) > 1;
        if (isAppend) {
          state.loadingMore = true;
        } else {
          state.listLoading = true;
        }
        state.error = null;
      })
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.listLoading = false;
        state.loadingMore = false;
        state.pagination = action.payload.pagination;

        if (action.payload.append) {
          const existingIds = new Set(state.items.map(extractItemId));
          const merged = [...state.items];
          action.payload.items.forEach(item => {
            const id = extractItemId(item);
            if (!id || !existingIds.has(id)) {
              merged.push(item);
            }
          });
          state.items = merged;
        } else {
          state.items = action.payload.items;
        }
      })
      .addCase(fetchNotifications.rejected, (state, action) => {
        state.listLoading = false;
        state.loadingMore = false;
        state.error =
          (action.payload as string) || 'Failed to fetch notifications';
      })

      .addCase(fetchNotificationCounts.pending, state => {
        state.countsLoading = true;
      })
      .addCase(fetchNotificationCounts.fulfilled, (state, action) => {
        state.countsLoading = false;
        state.counts = action.payload;
      })
      .addCase(fetchNotificationCounts.rejected, state => {
        state.countsLoading = false;
      })

      .addCase(fetchNotificationById.pending, state => {
        state.detailLoading = true;
      })
      .addCase(fetchNotificationById.fulfilled, (state, action) => {
        state.detailLoading = false;
        state.selectedNotification = action.payload;
      })
      .addCase(fetchNotificationById.rejected, state => {
        state.detailLoading = false;
      })

      .addCase(markNotificationAsRead.pending, (state, action) => {
        const targetId = String(action.meta.arg);
        const existing = state.items.find(
          item => extractItemId(item) === targetId,
        );
        if (existing && !isItemRead(existing)) {
          state.items = state.items.map(item =>
            extractItemId(item) === targetId ? markItemReadFields(item) : item,
          );
          state.counts.unread = Math.max(0, state.counts.unread - 1);
        }
      })
      .addCase(markNotificationAsRead.fulfilled, (state, action) => {
        const targetId = action.payload;
        state.items = state.items.map(item =>
          extractItemId(item) === targetId ? markItemReadFields(item) : item,
        );
      })

      .addCase(markAllNotificationsAsRead.pending, state => {
        state.actionLoading = true;
      })
      .addCase(markAllNotificationsAsRead.fulfilled, state => {
        state.actionLoading = false;
        state.items = state.items.map(markItemReadFields);
        state.counts.unread = 0;
      })
      .addCase(markAllNotificationsAsRead.rejected, (state, action) => {
        state.actionLoading = false;
        state.error =
          (action.payload as string) ||
          'Failed to mark all notifications as read';
      });
  },
});

export const { clearSelectedNotification } = notificationsSlice.actions;
export default notificationsSlice.reducer;
