import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { getData } from '../../../services/httpServices';
import { HOME_SCREEN_API_URLS } from './HomeScreenConstanst';
import { DashboardData, HomeScreenState } from './HomeScreenTypes';

const initialState: HomeScreenState = {
  loading: false,
  error: null,
  dashboard: null,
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
      });
  },
});

export const { clearHomeScreenError } = homeScreenSlice.actions;
export default homeScreenSlice.reducer;
