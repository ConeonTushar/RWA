import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import {
  deleteData,
  getData,
  patchData,
  postData,
} from '../../../services/httpServices';
import { NOTICES_API_URLS } from './NoticesConstants';
import {
  FetchNoticesParams,
  NoticeDeleteApiResponse,
  NoticeDetailApiResponse,
  NoticeDetailData,
  NoticeFiltersApiResponse,
  NoticeMenuData,
  NoticesListApiResponse,
  NoticesListData,
  NoticesState,
  NoticeSubmitApiResponse,
  NoticeSubmitResponseData,
  NoticeUpdateApiResponse,
  SubmitNoticePayload,
  UpdateNoticePayload,
} from './NoticesTypes';

const initialState: NoticesState = {
  menuLoading: false,
  menuError: null,
  submitLoading: false,
  submitError: null,
  noticesLoading: false,
  noticesRefreshing: false,
  noticesLoadingMore: false,
  noticesError: null,
  notices: [],
  noticesPagination: null,
  noticesCounts: null,
  detailLoading: false,
  detailError: null,
  selectedNotice: null,
  categories: [],
  audienceOptions: [],
  publishOptions: [],
};

const buildNoticeFormData = (payload: SubmitNoticePayload): FormData => {
  const formData = new FormData();
  formData.append('title', payload.title);
  formData.append('message', payload.message);
  formData.append('categoryId', String(payload.categoryId));
  formData.append('audience', JSON.stringify(payload.audience));

  if (payload.scheduledAt) {
    formData.append('scheduledAt', payload.scheduledAt);
  }

  if (payload.attachment?.uri) {
    formData.append('attachment', {
      uri: payload.attachment.uri,
      name: payload.attachment.name,
      type: payload.attachment.type,
    } as any);
  }

  return formData;
};

const buildUpdateNoticeFormData = (payload: UpdateNoticePayload): FormData => {
  const formData = new FormData();

  if (payload.title !== undefined) {
    formData.append('title', payload.title);
  }
  if (payload.message !== undefined) {
    formData.append('message', payload.message);
  }
  if (payload.categoryId !== undefined) {
    formData.append('categoryId', String(payload.categoryId));
  }
  if (payload.audience !== undefined) {
    formData.append('audience', JSON.stringify(payload.audience));
  }
  if (payload.scheduledAt !== undefined) {
    formData.append('scheduledAt', payload.scheduledAt);
  }
  if (payload.attachment?.uri && !/^https?:\/\//i.test(payload.attachment.uri)) {
    formData.append('attachment', {
      uri: payload.attachment.uri,
      name: payload.attachment.name,
      type: payload.attachment.type,
    } as any);
  }

  return formData;
};

export const fetchNotices = createAsyncThunk(
  'notices/fetchNotices',
  async (params: FetchNoticesParams | undefined, { rejectWithValue }) => {
    const page = params?.page ?? 1;
    const limit = params?.limit ?? 10;

    try {
      const result: any = await getData({
        url: NOTICES_API_URLS.LIST,
        params: { page, limit },
        allowCallWithoutToken: false,
      });

      if (typeof result === 'string') {
        return rejectWithValue(result);
      }
      if (result?.status === false || result?.success === false) {
        return rejectWithValue(result?.message || 'Failed to fetch notices');
      }

      const payload = (result as NoticesListApiResponse)?.data;
      return {
        notices: Array.isArray(payload?.notices) ? payload.notices : [],
        pagination: payload?.pagination ?? {
          page,
          limit,
          totalRecords: 0,
          totalPages: 1,
        },
        counts: payload?.counts ?? {
          all: 0,
          published: 0,
          scheduled: 0,
          draft: 0,
          waitingForApproval: 0,
        },
      } as NoticesListData;
    } catch (error: any) {
      return rejectWithValue(error?.message || 'Failed to fetch notices');
    }
  },
);

export const fetchNoticeById = createAsyncThunk(
  'notices/fetchNoticeById',
  async (noticeId: number | string, { rejectWithValue }) => {
    try {
      const result: any = await getData({
        url: NOTICES_API_URLS.DETAIL(noticeId),
        allowCallWithoutToken: false,
      });

      if (typeof result === 'string') {
        return rejectWithValue(result);
      }
      if (result?.status === false || result?.success === false) {
        return rejectWithValue(
          result?.message || 'Failed to fetch notice details',
        );
      }

      const payload = (result as NoticeDetailApiResponse)?.data;
      if (!payload) {
        return rejectWithValue('Notice details not found');
      }
      return payload as NoticeDetailData;
    } catch (error: any) {
      return rejectWithValue(
        error?.message || 'Failed to fetch notice details',
      );
    }
  },
);

export const fetchNoticeMenuData = createAsyncThunk(
  'notices/fetchNoticeMenuData',
  async (_, { rejectWithValue }) => {
    try {
      const result: any = await getData({
        url: NOTICES_API_URLS.FILTERS,
        allowCallWithoutToken: false,
      });

      if (typeof result === 'string') {
        return rejectWithValue(result);
      }
      if (result?.status === false || result?.success === false) {
        return rejectWithValue(
          result?.message || 'Failed to fetch notice configuration',
        );
      }

      const payload = (result as NoticeFiltersApiResponse)?.data;
      return {
        categories: Array.isArray(payload?.categories) ? payload.categories : [],
        audienceOptions: Array.isArray(payload?.audiences)
          ? payload.audiences
          : [],
        publishOptions: Array.isArray(payload?.publishOptions)
          ? payload.publishOptions
          : [],
      } as NoticeMenuData;
    } catch (error: any) {
      return rejectWithValue(
        error?.message || 'Failed to fetch notice configuration',
      );
    }
  },
);

export const publishNotice = createAsyncThunk(
  'notices/publishNotice',
  async (payload: SubmitNoticePayload, { rejectWithValue }) => {
    try {
      const result: any = await postData({
        url: NOTICES_API_URLS.PUBLISH,
        body: buildNoticeFormData(payload),
        allowCallWithoutToken: false,
      });

      if (typeof result === 'string') {
        return rejectWithValue(result);
      }
      if (result?.status === false || result?.success === false) {
        return rejectWithValue(result?.message || 'Failed to publish notice');
      }

      return result as NoticeSubmitApiResponse;
    } catch (error: any) {
      return rejectWithValue(error?.message || 'Failed to publish notice');
    }
  },
);

export const scheduleNotice = createAsyncThunk(
  'notices/scheduleNotice',
  async (payload: SubmitNoticePayload, { rejectWithValue }) => {
    try {
      const result: any = await postData({
        url: NOTICES_API_URLS.SCHEDULE,
        body: buildNoticeFormData(payload),
        allowCallWithoutToken: false,
      });

      if (typeof result === 'string') {
        return rejectWithValue(result);
      }
      if (result?.status === false || result?.success === false) {
        return rejectWithValue(result?.message || 'Failed to schedule notice');
      }

      return result as NoticeSubmitApiResponse;
    } catch (error: any) {
      return rejectWithValue(error?.message || 'Failed to schedule notice');
    }
  },
);

export const updateNotice = createAsyncThunk(
  'notices/updateNotice',
  async (payload: UpdateNoticePayload, { rejectWithValue }) => {
    try {
      const result: any = await patchData({
        url: NOTICES_API_URLS.UPDATE(payload.id),
        body: buildUpdateNoticeFormData(payload),
        allowCallWithoutToken: false,
      });

      if (typeof result === 'string') {
        return rejectWithValue(result);
      }
      if (result?.status === false || result?.success === false) {
        return rejectWithValue(result?.message || 'Failed to update notice');
      }

      return result as NoticeUpdateApiResponse;
    } catch (error: any) {
      return rejectWithValue(error?.message || 'Failed to update notice');
    }
  },
);

export const deleteNotice = createAsyncThunk(
  'notices/deleteNotice',
  async (noticeId: number | string, { rejectWithValue }) => {
    try {
      const result: any = await deleteData({
        url: NOTICES_API_URLS.DELETE(noticeId),
        allowCallWithoutToken: false,
      });

      if (typeof result === 'string') {
        return rejectWithValue(result);
      }
      if (result?.status === false || result?.success === false) {
        return rejectWithValue(result?.message || 'Failed to delete notice');
      }

      return {
        id: noticeId,
        response: result as NoticeDeleteApiResponse,
      };
    } catch (error: any) {
      return rejectWithValue(error?.message || 'Failed to delete notice');
    }
  },
);

const noticesSlice = createSlice({
  name: 'notices',
  initialState,
  reducers: {
    clearNoticesError: state => {
      state.menuError = null;
      state.submitError = null;
      state.noticesError = null;
      state.detailError = null;
    },
    clearSelectedNotice: state => {
      state.selectedNotice = null;
      state.detailError = null;
      state.detailLoading = false;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchNotices.pending, (state, action) => {
        const page = action.meta.arg?.page ?? 1;
        const isRefresh = action.meta.arg?.isRefresh ?? false;
        state.noticesError = null;

        if (isRefresh) {
          state.noticesRefreshing = true;
        } else if (page > 1) {
          state.noticesLoadingMore = true;
        } else {
          state.noticesLoading = true;
        }
      })
      .addCase(fetchNotices.fulfilled, (state, action) => {
        const page = action.meta.arg?.page ?? 1;
        state.noticesLoading = false;
        state.noticesRefreshing = false;
        state.noticesLoadingMore = false;
        state.noticesPagination = action.payload.pagination;
        state.noticesCounts = action.payload.counts;

        if (page > 1) {
          const existingIds = new Set(state.notices.map(item => item.id));
          const nextItems = action.payload.notices.filter(
            item => !existingIds.has(item.id),
          );
          state.notices = [...state.notices, ...nextItems];
        } else {
          state.notices = action.payload.notices;
        }
      })
      .addCase(fetchNotices.rejected, (state, action) => {
        state.noticesLoading = false;
        state.noticesRefreshing = false;
        state.noticesLoadingMore = false;
        state.noticesError =
          (action.payload as string) || 'Failed to fetch notices';
      })
      .addCase(fetchNoticeMenuData.pending, state => {
        state.menuLoading = true;
        state.menuError = null;
      })
      .addCase(fetchNoticeMenuData.fulfilled, (state, action) => {
        state.menuLoading = false;
        state.categories = action.payload.categories;
        state.audienceOptions = action.payload.audienceOptions;
        state.publishOptions = action.payload.publishOptions;
      })
      .addCase(fetchNoticeMenuData.rejected, (state, action) => {
        state.menuLoading = false;
        state.menuError =
          (action.payload as string) || 'Failed to fetch notice configuration';
      })
      .addCase(publishNotice.pending, state => {
        state.submitLoading = true;
        state.submitError = null;
      })
      .addCase(publishNotice.fulfilled, state => {
        state.submitLoading = false;
      })
      .addCase(publishNotice.rejected, (state, action) => {
        state.submitLoading = false;
        state.submitError =
          (action.payload as string) || 'Failed to publish notice';
      })
      .addCase(scheduleNotice.pending, state => {
        state.submitLoading = true;
        state.submitError = null;
      })
      .addCase(scheduleNotice.fulfilled, state => {
        state.submitLoading = false;
      })
      .addCase(scheduleNotice.rejected, (state, action) => {
        state.submitLoading = false;
        state.submitError =
          (action.payload as string) || 'Failed to schedule notice';
      })
      .addCase(fetchNoticeById.pending, state => {
        state.detailLoading = true;
        state.detailError = null;
        state.selectedNotice = null;
      })
      .addCase(fetchNoticeById.fulfilled, (state, action) => {
        state.detailLoading = false;
        state.selectedNotice = action.payload;
      })
      .addCase(fetchNoticeById.rejected, (state, action) => {
        state.detailLoading = false;
        state.detailError =
          (action.payload as string) || 'Failed to fetch notice details';
      })
      .addCase(updateNotice.pending, state => {
        state.submitLoading = true;
        state.submitError = null;
      })
      .addCase(updateNotice.fulfilled, (state, action) => {
        state.submitLoading = false;
        const updated = action.payload?.data;
        if (updated) {
          state.notices = state.notices.map(item =>
            item.id === updated.id ? { ...item, ...updated } : item,
          );
          if (state.selectedNotice?.id === updated.id) {
            state.selectedNotice = { ...state.selectedNotice, ...updated };
          }
        }
      })
      .addCase(updateNotice.rejected, (state, action) => {
        state.submitLoading = false;
        state.submitError =
          (action.payload as string) || 'Failed to update notice';
      })
      .addCase(deleteNotice.pending, state => {
        state.submitLoading = true;
        state.submitError = null;
      })
      .addCase(deleteNotice.fulfilled, (state, action) => {
        state.submitLoading = false;
        const deletedId = String(action.payload.id);
        const prevLength = state.notices.length;
        state.notices = state.notices.filter(
          item => String(item.id) !== deletedId,
        );
        if (state.noticesCounts && state.notices.length < prevLength) {
          state.noticesCounts.all = Math.max(0, state.noticesCounts.all - 1);
        }
        if (
          state.selectedNotice &&
          String(state.selectedNotice.id) === deletedId
        ) {
          state.selectedNotice = null;
        }
      })
      .addCase(deleteNotice.rejected, (state, action) => {
        state.submitLoading = false;
        state.submitError =
          (action.payload as string) || 'Failed to delete notice';
      });
  },
});

export const { clearNoticesError, clearSelectedNotice } = noticesSlice.actions;
export type { NoticeSubmitResponseData };
export default noticesSlice.reducer;
