import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { getData } from '../../../services/httpServices';
import { COMPLAINTS_API_URLS } from './ComplaintsConstants';
import {
  ComplaintsListPayload,
  ComplaintsState,
  FetchComplaintsParams,
  mapApiComplaintToItem,
} from './ComplaintsTypes';

const initialState: ComplaintsState = {
  loading: false,
  refreshing: false,
  loadingMore: false,
  error: null,
  items: [],
  pagination: {
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
    hasNextPage: false,
  },
  stats: null,
  detailLoading: false,
  detailError: null,
  selectedComplaint: null,
};

const extractComplaintsArray = (payload: any): any[] => {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.complaints)) return payload.complaints;
  if (Array.isArray(payload?.items)) return payload.items;
  if (Array.isArray(payload?.rows)) return payload.rows;
  if (Array.isArray(payload?.results)) return payload.results;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.data?.complaints)) return payload.data.complaints;
  if (Array.isArray(payload?.data?.items)) return payload.data.items;
  if (Array.isArray(payload?.data?.rows)) return payload.data.rows;
  return [];
};

export const fetchComplaints = createAsyncThunk<
  ComplaintsListPayload & { page: number },
  FetchComplaintsParams | void,
  { rejectValue: string }
>('complaints/fetchComplaints', async (params, { rejectWithValue }) => {
  const page = params?.page ?? 1;
  const limit = params?.limit ?? 10;

  try {
    const result: any = await getData({
      url: COMPLAINTS_API_URLS.LIST,
      params: { page, limit },
      allowCallWithoutToken: false,
    });

    if (typeof result === 'string') {
      return rejectWithValue(result);
    }
    if (result?.status === false || result?.success === false) {
      return rejectWithValue(result?.message || 'Failed to fetch complaints');
    }

    const dataRoot = result?.data ?? result;
    const rawItems = extractComplaintsArray(dataRoot);
    const items = rawItems.map(mapApiComplaintToItem);

    const meta = dataRoot?.pagination ?? result?.pagination ?? dataRoot?.meta ?? {};
    const total = Number(meta?.total ?? dataRoot?.total ?? items.length);
    const totalPages = Number(
      meta?.totalPages ??
        meta?.total_pages ??
        (limit > 0 ? Math.max(1, Math.ceil(total / limit)) : 1),
    );
    const currentPage = Number(meta?.page ?? meta?.currentPage ?? page);
    const hasNextPage =
      typeof meta?.hasNextPage === 'boolean'
        ? meta.hasNextPage
        : currentPage < totalPages || rawItems.length >= limit;

    const rawStats = dataRoot?.stats ?? dataRoot?.summary ?? result?.stats ?? null;
    const stats = rawStats
      ? {
          openCount: Number(rawStats?.openCount ?? rawStats?.open ?? 0),
          inProgressCount: Number(
            rawStats?.inProgressCount ?? rawStats?.in_progress ?? rawStats?.inProgress ?? 0,
          ),
          overdueCount: Number(rawStats?.overdueCount ?? rawStats?.overdue ?? 0),
        }
      : null;

    return {
      page: currentPage,
      items,
      pagination: {
        page: currentPage,
        limit,
        total,
        totalPages,
        hasNextPage,
      },
      stats,
    };
  } catch (error: any) {
    return rejectWithValue(error?.message || 'Failed to fetch complaints');
  }
});

export const fetchComplaintSummary = createAsyncThunk<
  ReturnType<typeof mapApiComplaintToItem>,
  string | number,
  { rejectValue: string }
>('complaints/fetchComplaintSummary', async (complaintId, { rejectWithValue }) => {
  try {
    const result: any = await getData({
      url: COMPLAINTS_API_URLS.SUMMARY(complaintId),
      allowCallWithoutToken: false,
    });

    if (typeof result === 'string') {
      return rejectWithValue(result);
    }
    if (result?.status === false || result?.success === false) {
      return rejectWithValue(
        result?.message || 'Failed to fetch complaint summary',
      );
    }

    const rawDetail =
      result?.data?.complaint ??
      result?.data?.summary ??
      result?.data ??
      result?.complaint ??
      result;

    return mapApiComplaintToItem(rawDetail);
  } catch (error: any) {
    return rejectWithValue(
      error?.message || 'Failed to fetch complaint summary',
    );
  }
});

const complaintsSlice = createSlice({
  name: 'complaints',
  initialState,
  reducers: {
    clearComplaintsError: state => {
      state.error = null;
      state.detailError = null;
    },
    clearSelectedComplaint: state => {
      state.selectedComplaint = null;
      state.detailError = null;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchComplaints.pending, (state, action) => {
        const arg = action.meta.arg;
        const page = arg?.page ?? 1;
        state.error = null;
        if (arg?.isRefresh) {
          state.refreshing = true;
        } else if (page > 1) {
          state.loadingMore = true;
        } else {
          state.loading = true;
        }
      })
      .addCase(fetchComplaints.fulfilled, (state, action) => {
        state.loading = false;
        state.refreshing = false;
        state.loadingMore = false;
        state.pagination = action.payload.pagination;
        if (action.payload.stats) {
          state.stats = action.payload.stats;
        }
        if (action.payload.page > 1) {
          const existingIds = new Set(state.items.map(item => item.id));
          const nextItems = action.payload.items.filter(
            item => !existingIds.has(item.id),
          );
          state.items = [...state.items, ...nextItems];
        } else {
          state.items = action.payload.items;
        }
      })
      .addCase(fetchComplaints.rejected, (state, action) => {
        state.loading = false;
        state.refreshing = false;
        state.loadingMore = false;
        state.error = action.payload || 'Failed to fetch complaints';
      })
      .addCase(fetchComplaintSummary.pending, state => {
        state.detailLoading = true;
        state.detailError = null;
      })
      .addCase(fetchComplaintSummary.fulfilled, (state, action) => {
        state.detailLoading = false;
        state.selectedComplaint = action.payload;
      })
      .addCase(fetchComplaintSummary.rejected, (state, action) => {
        state.detailLoading = false;
        state.detailError = action.payload || 'Failed to fetch complaint summary';
      });
  },
});

export const { clearComplaintsError, clearSelectedComplaint } =
  complaintsSlice.actions;
export default complaintsSlice.reducer;
