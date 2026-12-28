import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { getData } from '../../../services/httpServices';
import { HOME_SCREEN_API_URLS } from './HomeScreenConstanst';
import {
  DashboardData,
  FetchRecentActivityParams,
  HomeScreenState,
  RecentActivityApiItem,
} from './HomeScreenTypes';

const initialState: HomeScreenState = {
  loading: false,
  error: null,
  dashboard: null,
  recentActivity: [],
  recentActivityLoading: false,
  recentActivityError: null,
};

export const fetchHomeDashboard = createAsyncThunk(
  'homeScreen/fetchHomeDashboard',
  async (_, { rejectWithValue }) => {
    try {
      const result: any = await getData({
        url: HOME_SCREEN_API_URLS.DASHBOARD,
        allowCallWithoutToken: false,
      });

      if (typeof result === 'string') {
        return rejectWithValue(result);
      }
      if (result?.status === false || result?.success === false) {
        return rejectWithValue(
          result?.message || 'Failed to fetch home dashboard',
        );
      }
      return (result?.data ?? result) as DashboardData;
    } catch (error: any) {
      return rejectWithValue(
        error?.message || 'Failed to fetch home dashboard',
      );
    }
  },
);

export const fetchRecentActivity = createAsyncThunk<
  RecentActivityApiItem[],
  FetchRecentActivityParams | undefined,
  { rejectValue: string }
>(
  'homeScreen/fetchRecentActivity',
  async (params, { rejectWithValue }) => {
    try {
      const { page = 1, limit = 10, type = 'all' } = params || {};
      const result: any = await getData({
        url: HOME_SCREEN_API_URLS.RECENT_ACTIVITY(page, limit, type),
        allowCallWithoutToken: false,
      });

      if (typeof result === 'string') {
        return rejectWithValue(result);
      }
      if (result?.status === false || result?.success === false) {
        return rejectWithValue(
          result?.message || 'Failed to fetch recent activity',
        );
      }

      const payload = result?.data ?? result;
      if (Array.isArray(payload)) {
        return payload;
      }
      const list =
        payload?.activities ??
        payload?.items ??
        payload?.recentActivity ??
        payload?.records ??
        payload?.list ??
        payload?.rows ??
        [];
      return Array.isArray(list) ? list : [];
    } catch (error: any) {
      return rejectWithValue(
        error?.message || 'Failed to fetch recent activity',
      );
    }
  },
);

const homeScreenSlice = createSlice({
  name: 'homeScreen',
  initialState,
  reducers: {
    clearHomeScreenError: state => {
      state.error = null;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchHomeDashboard.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchHomeDashboard.fulfilled, (state, action) => {
        state.loading = false;
        state.dashboard = action.payload;
      })
      .addCase(fetchHomeDashboard.rejected, (state, action) => {
        state.loading = false;
        state.error =
          (action.payload as string) || 'Failed to fetch home dashboard';
      })
      .addCase(fetchRecentActivity.pending, state => {
        state.recentActivityLoading = true;
        state.recentActivityError = null;
      })
      .addCase(fetchRecentActivity.fulfilled, (state, action) => {
        state.recentActivityLoading = false;
        state.recentActivity = action.payload;
      })
      .addCase(fetchRecentActivity.rejected, (state, action) => {
        state.recentActivityLoading = false;
        state.recentActivityError =
          action.payload ||
          action.error.message ||
          'Failed to fetch recent activity';
      });
  },
});

export const { clearHomeScreenError } = homeScreenSlice.actions;
export default homeScreenSlice.reducer;
