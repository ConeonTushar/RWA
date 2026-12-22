import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { getData } from '../../../services/httpServices';
import { VISITORS_API_URLS } from './VisitorsConstants';
import {
  ApiVisitorItem,
  FetchVisitorsParams,
  VisitorDetailResponse,
  VisitorsListResponse,
  VisitorsPagination,
  VisitorsState,
} from './VisitorsTypes';

const initialState: VisitorsState = {
  visitors: [],
  pagination: null,
  activeStatus: null,
  loading: false,
  error: null,
  visitorDetail: null,
  detailLoading: false,
  detailError: null,
};

const extractVisitorsList = (result: VisitorsListResponse): ApiVisitorItem[] => {
  if (Array.isArray(result?.data)) {
    return result.data;
  }
  if (result?.data && typeof result.data === 'object') {
    if (Array.isArray(result.data.visitors)) {
      return result.data.visitors;
    }
    if (Array.isArray(result.data.items)) {
      return result.data.items;
    }
    if (Array.isArray(result.data.rows)) {
      return result.data.rows;
    }
    if (Array.isArray(result.data.list)) {
      return result.data.list;
    }
  }
  if (Array.isArray(result?.visitors)) {
    return result.visitors;
  }
  return [];
};

const extractPagination = (
  result: VisitorsListResponse,
): VisitorsPagination | null => {
  if (result?.data && !Array.isArray(result.data) && result.data.pagination) {
    return result.data.pagination;
  }
  return result?.pagination ?? null;
};

export const fetchVisitors = createAsyncThunk<
  {
    visitors: ApiVisitorItem[];
    pagination: VisitorsPagination | null;
    page: number;
  },
  FetchVisitorsParams,
  { rejectValue: string }
>(
  'visitors/fetchVisitors',
  async ({ societyId, status, page = 1, limit = 10 }, { rejectWithValue }) => {
    try {
      const params: Record<string, string | number> = {
        societyId,
        page,
        limit,
      };
      if (status) {
        params.status = status;
      }

      const result: any = await getData({
        url: VISITORS_API_URLS.LIST,
        params,
        allowCallWithoutToken: false,
      });

      if (typeof result === 'string') {
        return rejectWithValue(result);
      }
      if (result?.status === false || result?.success === false) {
        return rejectWithValue(result?.message || 'Failed to fetch visitors');
      }

      const typedResult = result as VisitorsListResponse;
      return {
        visitors: extractVisitorsList(typedResult),
        pagination: extractPagination(typedResult),
        page,
      };
    } catch (error: any) {
      return rejectWithValue(error?.message || 'Failed to fetch visitors');
    }
  },
);

const extractVisitorDetail = (
  result: VisitorDetailResponse & ApiVisitorItem,
): ApiVisitorItem | null => {
  const rawData = result?.data;
  if (rawData && !Array.isArray(rawData) && typeof rawData === 'object') {
    if ('visitor' in rawData && rawData.visitor) {
      return rawData.visitor;
    }
    return rawData as ApiVisitorItem;
  }
  if (result?.id !== undefined || result?.visitorId !== undefined || result?.name || result?.visitorName) {
    return result;
  }
  return null;
};

export const fetchVisitorDetails = createAsyncThunk<
  ApiVisitorItem,
  number | string,
  { rejectValue: string }
>('visitors/fetchVisitorDetails', async (visitorId, { rejectWithValue }) => {
  try {
    const result: any = await getData({
      url: VISITORS_API_URLS.DETAILS(visitorId),
      allowCallWithoutToken: false,
    });

    if (typeof result === 'string') {
      return rejectWithValue(result);
    }
    if (result?.status === false || result?.success === false) {
      return rejectWithValue(
        result?.message || 'Failed to fetch visitor details',
      );
    }

    const detail = extractVisitorDetail(result);
    if (!detail) {
      return rejectWithValue('Invalid response from server');
    }

    return detail;
  } catch (error: any) {
    return rejectWithValue(error?.message || 'Failed to fetch visitor details');
  }
});

const visitorsSlice = createSlice({
  name: 'visitors',
  initialState,
  reducers: {
    clearVisitorDetail: state => {
      state.visitorDetail = null;
      state.detailLoading = false;
      state.detailError = null;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchVisitors.pending, (state, action) => {
        const nextStatus = action.meta.arg.status ?? null;
        if (state.activeStatus !== nextStatus) {
          state.visitors = [];
          state.pagination = null;
          state.activeStatus = nextStatus;
        }
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchVisitors.fulfilled, (state, action) => {
        state.loading = false;
        state.pagination = action.payload.pagination;
        if (action.payload.page > 1) {
          const existingIds = new Set(
            state.visitors.map(v => String(v.id ?? v.visitorId ?? '')),
          );
          const nextItems = action.payload.visitors.filter(
            v => !existingIds.has(String(v.id ?? v.visitorId ?? '')),
          );
          state.visitors = [...state.visitors, ...nextItems];
        } else {
          state.visitors = action.payload.visitors;
        }
      })
      .addCase(fetchVisitors.rejected, (state, action) => {
        state.loading = false;
        state.error =
          action.payload || action.error.message || 'Failed to fetch visitors';
      })
      .addCase(fetchVisitorDetails.pending, state => {
        state.visitorDetail = null;
        state.detailLoading = true;
        state.detailError = null;
      })
      .addCase(fetchVisitorDetails.fulfilled, (state, action) => {
        state.detailLoading = false;
        state.visitorDetail = action.payload;
      })
      .addCase(fetchVisitorDetails.rejected, (state, action) => {
        state.detailLoading = false;
        state.detailError =
          action.payload ||
          action.error.message ||
          'Failed to fetch visitor details';
      });
  },
});

export const { clearVisitorDetail } = visitorsSlice.actions;
export default visitorsSlice.reducer;
