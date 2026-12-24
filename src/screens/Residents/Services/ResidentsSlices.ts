import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { getData } from '../../../services/httpServices';
import { RESIDENTS_API_URLS } from './ResidentsConstants';
import {
  FetchResidentUsersParams,
  ResidentApiUser,
  ResidentsListResponse,
  ResidentsPagination,
  ResidentsState,
} from './ResidentsTypes';

const initialState: ResidentsState = {
  users: [],
  pagination: null,
  loading: false,
  error: null,
};

export const fetchResidentUsers = createAsyncThunk<
  { users: ResidentApiUser[]; pagination: ResidentsPagination | null },
  FetchResidentUsersParams,
  { rejectValue: string }
>(
  'residents/fetchResidentUsers',
  async ({ societyId, page = 1, limit = 20 }, { rejectWithValue }) => {
    try {
      const result: any = await getData({
        url: RESIDENTS_API_URLS.GET_USERS(societyId, page, limit),
        allowCallWithoutToken: false,
      });

    if (typeof result === 'string') {
      return rejectWithValue(result);
    }
    if (result?.status === false || result?.success === false) {
      return rejectWithValue(result?.message || 'Failed to fetch users');
    }

    const data = (result as ResidentsListResponse)?.data;
    const users = Array.isArray(data?.users) ? data.users : [];
    const pagination = data?.pagination ?? null;

    return { users, pagination };
  } catch (error: any) {
    return rejectWithValue(error?.message || 'Failed to fetch users');
  }
  },
);

const residentsSlice = createSlice({
  name: 'residents',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(fetchResidentUsers.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchResidentUsers.fulfilled, (state, action) => {
        state.loading = false;
        state.users = action.payload.users;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchResidentUsers.rejected, (state, action) => {
        state.loading = false;
        state.error =
          action.payload || action.error.message || 'Failed to fetch users';
      });
  },
});

export default residentsSlice.reducer;
