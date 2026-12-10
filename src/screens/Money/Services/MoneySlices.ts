import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { getData, postData } from '../../../services/httpServices';
import { MONEY_API_URLS } from './MoneyConstants';
import {
  DuesByFlatResponseData,
  FetchDuesByFlatParams,
  FetchFlatLedgerParams,
  FinancialOverviewData,
  FlatLedgerResponseData,
  MoneyState,
  RecordPaymentPayload,
} from './MoneyTypes';

const initialState: MoneyState = {
  loading: false,
  error: null,
  overview: null,
  duesLoading: false,
  duesLoadingMore: false,
  duesError: null,
  duesFlats: [],
  duesPagination: null,
  ledgerLoading: false,
  ledgerLoadingMore: false,
  ledgerError: null,
  flatLedger: null,
  recordingPayment: false,
  recordPaymentError: null,
};

export const fetchFinancialOverview = createAsyncThunk(
  'money/fetchFinancialOverview',
  async (reportingPeriod: string, { rejectWithValue }) => {
    try {
      const result: any = await getData({
        url: MONEY_API_URLS.FINANCIAL_OVERVIEW,
        params: { reportingPeriod },
        allowCallWithoutToken: false,
      });

      if (typeof result === 'string') {
        return rejectWithValue(result);
      }
      if (result?.status === false || result?.success === false) {
        return rejectWithValue(
          result?.message || 'Failed to fetch financial overview',
        );
      }
      return (result?.data ?? result) as FinancialOverviewData;
    } catch (error: any) {
      return rejectWithValue(
        error?.message || 'Failed to fetch financial overview',
      );
    }
  },
);

export const fetchDuesByFlat = createAsyncThunk(
  'money/fetchDuesByFlat',
  async (params: FetchDuesByFlatParams, { rejectWithValue }) => {
    try {
      const queryParams: Record<string, string | number> = {
        reportingPeriod: params.reportingPeriod,
        page: params.page ?? 1,
        limit: params.limit ?? 10,
      };
      if (params.search?.trim()) {
        queryParams.search = params.search.trim();
      }
      if (params.status) {
        queryParams.status = params.status;
      }

      const result: any = await getData({
        url: MONEY_API_URLS.DUES_BY_FLAT,
        params: queryParams,
        allowCallWithoutToken: false,
      });

      if (typeof result === 'string') {
        return rejectWithValue(result);
      }
      if (result?.status === false || result?.success === false) {
        return rejectWithValue(
          result?.message || 'Failed to fetch dues by flat',
        );
      }
      return (result?.data ?? result) as DuesByFlatResponseData;
    } catch (error: any) {
      return rejectWithValue(
        error?.message || 'Failed to fetch dues by flat',
      );
    }
  },
);

export const fetchFlatLedger = createAsyncThunk(
  'money/fetchFlatLedger',
  async (params: FetchFlatLedgerParams, { rejectWithValue }) => {
    try {
      const result: any = await getData({
        url: `${MONEY_API_URLS.FLAT_LEDGER}/${params.flatId}`,
        params: {
          page: params.page ?? 1,
          limit: params.limit ?? 10,
        },
        allowCallWithoutToken: false,
      });

      if (typeof result === 'string') {
        return rejectWithValue(result);
      }
      if (result?.status === false || result?.success === false) {
        return rejectWithValue(
          result?.message || 'Failed to fetch flat ledger',
        );
      }
      return (result?.data ?? result) as FlatLedgerResponseData;
    } catch (error: any) {
      return rejectWithValue(
        error?.message || 'Failed to fetch flat ledger',
      );
    }
  },
);

export const recordPayment = createAsyncThunk(
  'money/recordPayment',
  async (payload: RecordPaymentPayload, { rejectWithValue }) => {
    try {
      const result: any = await postData({
        url: MONEY_API_URLS.RECORD_PAYMENT,
        body: payload,
        allowCallWithoutToken: false,
      });

      if (typeof result === 'string') {
        return rejectWithValue(result);
      }
      if (result?.status === false || result?.success === false) {
        return rejectWithValue(
          result?.message || 'Failed to record payment',
        );
      }
      return result?.data ?? result;
    } catch (error: any) {
      return rejectWithValue(error?.message || 'Failed to record payment');
    }
  },
);

const moneySlice = createSlice({
  name: 'money',
  initialState,
  reducers: {
    clearMoneyError: state => {
      state.error = null;
    },
    clearFlatLedger: state => {
      state.flatLedger = null;
      state.ledgerError = null;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchFinancialOverview.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchFinancialOverview.fulfilled, (state, action) => {
        state.loading = false;
        state.overview = action.payload;
      })
      .addCase(fetchFinancialOverview.rejected, (state, action) => {
        state.loading = false;
        state.error =
          (action.payload as string) || 'Failed to fetch financial overview';
      })
      .addCase(fetchDuesByFlat.pending, (state, action) => {
        const page = action.meta.arg.page ?? 1;
        if (page > 1) {
          state.duesLoadingMore = true;
        } else {
          state.duesLoading = true;
        }
        state.duesError = null;
      })
      .addCase(fetchDuesByFlat.fulfilled, (state, action) => {
        const page = action.meta.arg.page ?? 1;
        state.duesLoading = false;
        state.duesLoadingMore = false;
        state.duesPagination = action.payload.pagination ?? null;
        const incomingDues = action.payload.dues ?? [];
        state.duesFlats =
          page > 1 ? [...state.duesFlats, ...incomingDues] : incomingDues;
      })
      .addCase(fetchDuesByFlat.rejected, (state, action) => {
        state.duesLoading = false;
        state.duesLoadingMore = false;
        state.duesError =
          (action.payload as string) || 'Failed to fetch dues by flat';
      })
      .addCase(fetchFlatLedger.pending, (state, action) => {
        const page = action.meta.arg.page ?? 1;
        if (page > 1) {
          state.ledgerLoadingMore = true;
        } else {
          state.ledgerLoading = true;
        }
        state.ledgerError = null;
      })
      .addCase(fetchFlatLedger.fulfilled, (state, action) => {
        const page = action.meta.arg.page ?? 1;
        state.ledgerLoading = false;
        state.ledgerLoadingMore = false;
        const incomingLedger = action.payload.monthlyLedger ?? [];
        if (page > 1 && state.flatLedger) {
          state.flatLedger = {
            ...action.payload,
            monthlyLedger: [
              ...(state.flatLedger.monthlyLedger ?? []),
              ...incomingLedger,
            ],
          };
        } else {
          state.flatLedger = action.payload;
        }
      })
      .addCase(fetchFlatLedger.rejected, (state, action) => {
        state.ledgerLoading = false;
        state.ledgerLoadingMore = false;
        state.ledgerError =
          (action.payload as string) || 'Failed to fetch flat ledger';
      })
      .addCase(recordPayment.pending, state => {
        state.recordingPayment = true;
        state.recordPaymentError = null;
      })
      .addCase(recordPayment.fulfilled, state => {
        state.recordingPayment = false;
      })
      .addCase(recordPayment.rejected, (state, action) => {
        state.recordingPayment = false;
        state.recordPaymentError =
          (action.payload as string) || 'Failed to record payment';
      });
  },
});

export const { clearMoneyError, clearFlatLedger } = moneySlice.actions;
export default moneySlice.reducer;
