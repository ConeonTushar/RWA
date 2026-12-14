import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { getData, patchData, postData } from '../../../services/httpServices';
import { MONEY_API_URLS } from './MoneyConstants';
import {
  AddExpensePayload,
  AddExpenseResponseData,
  ChargeWaiverReasonsData,
  DuesByFlatResponseData,
  ExpenseApprovalDetailData,
  ExpenseCategoryItem,
  ExpenseSummaryResponseData,
  FetchDuesByFlatParams,
  FetchExpenseSummaryParams,
  FetchFlatLedgerParams,
  FetchReportsSummaryParams,
  FinancialAdjustmentPayload,
  FinancialOverviewData,
  FlatLedgerResponseData,
  MoneyState,
  RecordPaymentPayload,
  ReportsSummaryResponseData,
  UpdateExpenseStatusPayload,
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
  chargeWaiverReasons: null,
  chargeWaiverReasonsLoading: false,
  chargeWaiverReasonsError: null,
  creatingAdjustment: false,
  createAdjustmentError: null,
  addingExpense: false,
  addExpenseError: null,
  expenseCategories: [],
  expenseCategoriesLoading: false,
  expenseCategoriesError: null,
  expenseSummary: null,
  expenseSummaryLoading: false,
  expenseSummaryError: null,
  expenseApprovalDetail: null,
  expenseApprovalDetailLoading: false,
  expenseApprovalDetailError: null,
  updatingExpenseStatus: false,
  updateExpenseStatusError: null,
  reportsSummary: null,
  reportsSummaryLoading: false,
  reportsSummaryError: null,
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
      return rejectWithValue(error?.message || 'Failed to fetch dues by flat');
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
      return rejectWithValue(error?.message || 'Failed to fetch flat ledger');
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
        return rejectWithValue(result?.message || 'Failed to record payment');
      }
      return result?.data ?? result;
    } catch (error: any) {
      return rejectWithValue(error?.message || 'Failed to record payment');
    }
  },
);

export const fetchChargeWaiverReasons = createAsyncThunk(
  'money/fetchChargeWaiverReasons',
  async (_, { rejectWithValue }) => {
    try {
      const result: any = await getData({
        url: MONEY_API_URLS.CHARGE_WAIVER_REASONS,
        allowCallWithoutToken: false,
      });

      if (typeof result === 'string') {
        return rejectWithValue(result);
      }
      if (result?.status === false || result?.success === false) {
        return rejectWithValue(
          result?.message || 'Failed to fetch charge/waiver reasons',
        );
      }
      return (result?.data ?? null) as ChargeWaiverReasonsData | null;
    } catch (error: any) {
      return rejectWithValue(
        error?.message || 'Failed to fetch charge/waiver reasons',
      );
    }
  },
);

export const createFinancialAdjustment = createAsyncThunk(
  'money/createFinancialAdjustment',
  async (payload: FinancialAdjustmentPayload, { rejectWithValue }) => {
    try {
      const { flatId, ...body } = payload;
      const result: any = await postData({
        url: `${MONEY_API_URLS.FLAT_CHARGE_WAIVER}/${flatId}/charge-waiver`,
        body,
        allowCallWithoutToken: false,
      });

      if (typeof result === 'string') {
        return rejectWithValue(result);
      }
      if (result?.status === false || result?.success === false) {
        return rejectWithValue(
          result?.message || 'Failed to create financial adjustment',
        );
      }
      return result?.data ?? result;
    } catch (error: any) {
      return rejectWithValue(
        error?.message || 'Failed to create financial adjustment',
      );
    }
  },
);

export const addExpense = createAsyncThunk(
  'money/addExpense',
  async (payload: AddExpensePayload, { rejectWithValue }) => {
    try {
      const body = new FormData();
      body.append('categoryId', String(payload.categoryId));
      body.append('title', payload.title);
      body.append('paymentMode', payload.paymentMode);
      body.append('vendorName', payload.vendorName);
      body.append('amount', String(payload.amount));
      body.append('expenseDate', payload.expenseDate);
      body.append('description', payload.description);
      body.append('status', payload.status ?? 'pending');

      if (payload.invoice?.uri) {
        body.append('invoice', {
          uri: payload.invoice.uri,
          type: payload.invoice.type || 'image/jpeg',
          name: payload.invoice.name || 'invoice.jpg',
        } as any);
      }

      const result: any = await postData({
        url: MONEY_API_URLS.ADD_EXPENSE,
        body,
        allowCallWithoutToken: false,
      });

      if (typeof result === 'string') {
        return rejectWithValue(result);
      }
      if (result?.status === false || result?.success === false) {
        return rejectWithValue(result?.message || 'Failed to add expense');
      }
      return result?.data ?? result;
    } catch (error: any) {
      return rejectWithValue(error?.message || 'Failed to add expense');
    }
  },
);

export const fetchExpenseCategories = createAsyncThunk(
  'money/fetchExpenseCategories',
  async (_, { rejectWithValue }) => {
    try {
      const result: any = await getData({
        url: MONEY_API_URLS.EXPENSE_CATEGORIES,
        allowCallWithoutToken: false,
      });

      if (typeof result === 'string') {
        return rejectWithValue(result);
      }
      if (result?.status === false || result?.success === false) {
        return rejectWithValue(
          result?.message || 'Failed to fetch expense categories',
        );
      }
      const data = result?.data ?? result;
      return (
        Array.isArray(data) ? data : data?.categories ?? []
      ) as ExpenseCategoryItem[];
    } catch (error: any) {
      return rejectWithValue(
        error?.message || 'Failed to fetch expense categories',
      );
    }
  },
);

export const fetchExpenseSummary = createAsyncThunk(
  'money/fetchExpenseSummary',
  async (params: FetchExpenseSummaryParams, { rejectWithValue }) => {
    try {
      const result: any = await getData({
        url: MONEY_API_URLS.EXPENSE_SUMMARY,
        params: {
          month: params.month,
          year: params.year,
        },
        allowCallWithoutToken: false,
      });

      if (typeof result === 'string') {
        return rejectWithValue(result);
      }
      if (result?.status === false || result?.success === false) {
        return rejectWithValue(
          result?.message || 'Failed to fetch expense summary',
        );
      }
      return (result?.data ?? result) as ExpenseSummaryResponseData;
    } catch (error: any) {
      return rejectWithValue(
        error?.message || 'Failed to fetch expense summary',
      );
    }
  },
);

export const fetchExpenseApprovalDetail = createAsyncThunk(
  'money/fetchExpenseApprovalDetail',
  async (expenseId: number | string, { rejectWithValue }) => {
    try {
      const result: any = await getData({
        url: `${MONEY_API_URLS.EXPENSE_APPROVALS}/${expenseId}`,
        allowCallWithoutToken: false,
      });

      if (typeof result === 'string') {
        return rejectWithValue(result);
      }
      if (result?.status === false || result?.success === false) {
        return rejectWithValue(
          result?.message || 'Failed to fetch expense approval details',
        );
      }
      return (result?.data ?? result) as ExpenseApprovalDetailData;
    } catch (error: any) {
      return rejectWithValue(
        error?.message || 'Failed to fetch expense approval details',
      );
    }
  },
);

export const updateExpenseStatus = createAsyncThunk(
  'money/updateExpenseStatus',
  async (payload: UpdateExpenseStatusPayload, { rejectWithValue }) => {
    try {
      const result: any = await patchData({
        url: `${MONEY_API_URLS.EXPENSE_STATUS}/${payload.expenseId}/status`,
        body: {
          status: payload.status,
          remarks: payload.remarks ?? '',
        },
        allowCallWithoutToken: false,
      });

      if (typeof result === 'string') {
        return rejectWithValue(result);
      }
      if (result?.status === false || result?.success === false) {
        return rejectWithValue(
          result?.message || `Failed to ${payload.status} expense`,
        );
      }
      return result?.data ?? result;
    } catch (error: any) {
      return rejectWithValue(
        error?.message || `Failed to ${payload.status} expense`,
      );
    }
  },
);

export const fetchReportsSummary = createAsyncThunk(
  'money/fetchReportsSummary',
  async (params: FetchReportsSummaryParams, { rejectWithValue }) => {
    try {
      const result: any = await getData({
        url: MONEY_API_URLS.REPORTS_SUMMARY,
        params: {
          month: params.month,
          year: params.year,
        },
        allowCallWithoutToken: false,
      });

      if (typeof result === 'string') {
        return rejectWithValue(result);
      }
      if (result?.status === false || result?.success === false) {
        return rejectWithValue(
          result?.message || 'Failed to fetch reports summary',
        );
      }
      return (result?.data ?? result) as ReportsSummaryResponseData;
    } catch (error: any) {
      return rejectWithValue(
        error?.message || 'Failed to fetch reports summary',
      );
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
    clearExpenseApprovalDetail: state => {
      state.expenseApprovalDetail = null;
      state.expenseApprovalDetailError = null;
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
      })
      .addCase(fetchChargeWaiverReasons.pending, state => {
        state.chargeWaiverReasonsLoading = true;
        state.chargeWaiverReasonsError = null;
      })
      .addCase(fetchChargeWaiverReasons.fulfilled, (state, action) => {
        state.chargeWaiverReasonsLoading = false;
        state.chargeWaiverReasons = action.payload;
      })
      .addCase(fetchChargeWaiverReasons.rejected, (state, action) => {
        state.chargeWaiverReasonsLoading = false;
        state.chargeWaiverReasonsError =
          (action.payload as string) || 'Failed to fetch charge/waiver reasons';
      })
      .addCase(createFinancialAdjustment.pending, state => {
        state.creatingAdjustment = true;
        state.createAdjustmentError = null;
      })
      .addCase(createFinancialAdjustment.fulfilled, state => {
        state.creatingAdjustment = false;
      })
      .addCase(createFinancialAdjustment.rejected, (state, action) => {
        state.creatingAdjustment = false;
        state.createAdjustmentError =
          (action.payload as string) || 'Failed to create financial adjustment';
      })
      .addCase(addExpense.pending, state => {
        state.addingExpense = true;
        state.addExpenseError = null;
      })
      .addCase(addExpense.fulfilled, state => {
        state.addingExpense = false;
      })
      .addCase(addExpense.rejected, (state, action) => {
        state.addingExpense = false;
        state.addExpenseError =
          (action.payload as string) || 'Failed to add expense';
      })
      .addCase(fetchExpenseCategories.pending, state => {
        state.expenseCategoriesLoading = true;
        state.expenseCategoriesError = null;
      })
      .addCase(fetchExpenseCategories.fulfilled, (state, action) => {
        state.expenseCategoriesLoading = false;
        state.expenseCategories = action.payload;
      })
      .addCase(fetchExpenseCategories.rejected, (state, action) => {
        state.expenseCategoriesLoading = false;
        state.expenseCategoriesError =
          (action.payload as string) || 'Failed to fetch expense categories';
      })
      .addCase(fetchExpenseSummary.pending, state => {
        state.expenseSummaryLoading = true;
        state.expenseSummaryError = null;
      })
      .addCase(fetchExpenseSummary.fulfilled, (state, action) => {
        state.expenseSummaryLoading = false;
        state.expenseSummary = action.payload;
      })
      .addCase(fetchExpenseSummary.rejected, (state, action) => {
        state.expenseSummaryLoading = false;
        state.expenseSummaryError =
          (action.payload as string) || 'Failed to fetch expense summary';
      })
      .addCase(fetchExpenseApprovalDetail.pending, state => {
        state.expenseApprovalDetailLoading = true;
        state.expenseApprovalDetailError = null;
      })
      .addCase(fetchExpenseApprovalDetail.fulfilled, (state, action) => {
        state.expenseApprovalDetailLoading = false;
        state.expenseApprovalDetail = action.payload;
      })
      .addCase(fetchExpenseApprovalDetail.rejected, (state, action) => {
        state.expenseApprovalDetailLoading = false;
        state.expenseApprovalDetailError =
          (action.payload as string) ||
          'Failed to fetch expense approval details';
      })
      .addCase(updateExpenseStatus.pending, state => {
        state.updatingExpenseStatus = true;
        state.updateExpenseStatusError = null;
      })
      .addCase(updateExpenseStatus.fulfilled, state => {
        state.updatingExpenseStatus = false;
      })
      .addCase(updateExpenseStatus.rejected, (state, action) => {
        state.updatingExpenseStatus = false;
        state.updateExpenseStatusError =
          (action.payload as string) || 'Failed to update expense status';
      })
      .addCase(fetchReportsSummary.pending, state => {
        state.reportsSummaryLoading = true;
        state.reportsSummaryError = null;
      })
      .addCase(fetchReportsSummary.fulfilled, (state, action) => {
        state.reportsSummaryLoading = false;
        state.reportsSummary = action.payload;
      })
      .addCase(fetchReportsSummary.rejected, (state, action) => {
        state.reportsSummaryLoading = false;
        state.reportsSummaryError =
          (action.payload as string) || 'Failed to fetch reports summary';
      });
  },
});

export const { clearMoneyError, clearFlatLedger, clearExpenseApprovalDetail } =
  moneySlice.actions;
export default moneySlice.reducer;
