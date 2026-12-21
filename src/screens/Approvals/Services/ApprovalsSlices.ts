import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { getData, patchData } from '../../../services/httpServices';
import { APPROVALS_API_URLS } from './ApprovalsConstants';
import {
  ApprovalReasonOption,
  ApprovalsPagination,
  ApprovalsState,
  ApprovalsSummaryItem,
  ApprovalsTabsCount,
  FetchResidentApprovalsParams,
  ResidentApprovalActionPayload,
  ResidentApprovalDetail,
  ResidentApprovalListItem,
} from './ApprovalsTypes';

const initialState: ApprovalsState = {
  summary: [],
  tabs: null,

  residents: [],
  pagination: null,
  listLoading: false,
  listError: null,

  selectedDetail: null,
  detailLoading: false,
  detailError: null,

  reasonsByType: {
    info_requested: [],
    rejected: [],
  },
  reasonsLoading: false,
  reasonsError: null,

  actionLoading: false,
  actionError: null,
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

export const fetchResidentApprovals = createAsyncThunk<
  {
    summary: ApprovalsSummaryItem[];
    tabs: ApprovalsTabsCount | null;
    residents: ResidentApprovalListItem[];
    pagination: ApprovalsPagination | null;
  },
  FetchResidentApprovalsParams,
  { rejectValue: string }
>(
  'approvals/fetchResidentApprovals',
  async (
    { societyId, page = 1, limit = 20, status, search },
    { rejectWithValue },
  ) => {
    try {
      const params: Record<string, any> = { page, limit };
      if (societyId !== undefined && societyId !== null && societyId !== '') {
        params.societyId = societyId;
      }
      if (status) params.status = status;
      if (search && search.trim()) params.search = search.trim();

      const result: any = await getData({
        url: APPROVALS_API_URLS.RESIDENTS_LIST,
        params,
        allowCallWithoutToken: false,
      });

      const err = isErrorResponse(result);
      if (err) return rejectWithValue(err);

      const data = result?.data ?? result;
      const summary: ApprovalsSummaryItem[] = Array.isArray(data?.summary)
        ? data.summary
        : [];
      const tabs: ApprovalsTabsCount | null = data?.tabs ?? null;
      const list: ResidentApprovalListItem[] = Array.isArray(data?.items)
        ? data.items
        : Array.isArray(data?.residents)
          ? data.residents
          : Array.isArray(data?.rows)
            ? data.rows
            : Array.isArray(data)
              ? data
              : [];

      const pagination = data?.pagination ?? result?.pagination ?? null;

      return { summary, tabs, residents: list, pagination };
    } catch (error: any) {
      return rejectWithValue(
        error?.message || 'Failed to fetch resident approvals',
      );
    }
  },
);

export const fetchResidentRequestDetail = createAsyncThunk<
  ResidentApprovalDetail,
  number | string,
  { rejectValue: string }
>('approvals/fetchResidentRequestDetail', async (id, { rejectWithValue }) => {
  try {
    const result: any = await getData({
      url: APPROVALS_API_URLS.RESIDENT_DETAIL(id),
      allowCallWithoutToken: false,
    });

    const err = isErrorResponse(result);
    if (err) return rejectWithValue(err);

    const detail = result?.data?.resident ?? result?.data ?? result;
    return detail as ResidentApprovalDetail;
  } catch (error: any) {
    return rejectWithValue(
      error?.message || 'Failed to fetch resident request detail',
    );
  }
});

export const fetchApprovalReasons = createAsyncThunk<
  {
    type: 'info_requested' | 'rejected';
    reasons: ApprovalReasonOption[];
  },
  'info_requested' | 'rejected',
  { rejectValue: string }
>('approvals/fetchReasons', async (type, { rejectWithValue }) => {
  try {
    const result: any = await getData({
      url: APPROVALS_API_URLS.REASONS(type),
      allowCallWithoutToken: false,
    });

    const err = isErrorResponse(result);
    if (err) return rejectWithValue(err);

    const rawList = Array.isArray(result?.data?.reasons)
      ? result.data.reasons
      : Array.isArray(result?.data)
        ? result.data
        : Array.isArray(result?.reasons)
          ? result.reasons
          : Array.isArray(result)
            ? result
            : [];

    const reasons: ApprovalReasonOption[] = rawList.map(
      (item: any, index: number) => {
        if (typeof item === 'string') {
          return { id: item, name: item };
        }
        const label =
          item.label ??
          item.name ??
          item.reason ??
          item.title ??
          `Reason ${index + 1}`;
        const id = item.id ?? item.value ?? item.code ?? label;
        return {
          id,
          name: label,
          label: item.label,
          value: item.value,
          code: item.code,
        };
      },
    );

    return { type, reasons };
  } catch (error: any) {
    return rejectWithValue(error?.message || 'Failed to fetch reasons');
  }
});

export const performResidentApprovalAction = createAsyncThunk<
  {
    id: number | string;
    action: 'approve' | 'reject' | 'info_requested';
    verificationStatus?: string;
    message?: string;
  },
  ResidentApprovalActionPayload,
  { rejectValue: string }
>(
  'approvals/performAction',
  async ({ id, action, reason, message }, { rejectWithValue }) => {
    try {
      const body: Record<string, any> = { action };
      if (action !== 'approve') {
        if (reason !== undefined && reason !== null && reason !== '') {
          body.reason = reason;
        }
        if (message !== undefined && message.trim() !== '') {
          body.message = message.trim();
        }
      }

      const result: any = await patchData({
        url: APPROVALS_API_URLS.RESIDENT_ACTION(id),
        body,
        allowCallWithoutToken: false,
      });

      const err = isErrorResponse(result);
      if (err) return rejectWithValue(err);

      return {
        id: result?.data?.id ?? id,
        action,
        verificationStatus: result?.data?.verificationStatus,
        message: result?.message,
      };
    } catch (error: any) {
      return rejectWithValue(
        error?.message || 'Failed to update approval request',
      );
    }
  },
);

const approvalsSlice = createSlice({
  name: 'approvals',
  initialState,
  reducers: {
    clearSelectedApprovalDetail: state => {
      state.selectedDetail = null;
      state.detailError = null;
    },
  },
  extraReducers: builder => {
    builder
      // Residents List (includes summary & tabs)
      .addCase(fetchResidentApprovals.pending, state => {
        state.listLoading = true;
        state.listError = null;
      })
      .addCase(fetchResidentApprovals.fulfilled, (state, action) => {
        state.listLoading = false;
        state.summary = action.payload.summary;
        state.tabs = action.payload.tabs;
        state.residents = action.payload.residents;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchResidentApprovals.rejected, (state, action) => {
        state.listLoading = false;
        state.listError =
          action.payload || action.error.message || 'Failed to fetch residents';
      })

      // Detail
      .addCase(fetchResidentRequestDetail.pending, state => {
        state.detailLoading = true;
        state.detailError = null;
      })
      .addCase(fetchResidentRequestDetail.fulfilled, (state, action) => {
        state.detailLoading = false;
        state.selectedDetail = action.payload;
      })
      .addCase(fetchResidentRequestDetail.rejected, (state, action) => {
        state.detailLoading = false;
        state.detailError =
          action.payload || action.error.message || 'Failed to fetch detail';
      })

      // Reasons
      .addCase(fetchApprovalReasons.pending, state => {
        state.reasonsLoading = true;
        state.reasonsError = null;
      })
      .addCase(fetchApprovalReasons.fulfilled, (state, action) => {
        state.reasonsLoading = false;
        state.reasonsByType[action.payload.type] = action.payload.reasons;
      })
      .addCase(fetchApprovalReasons.rejected, (state, action) => {
        state.reasonsLoading = false;
        state.reasonsError =
          action.payload || action.error.message || 'Failed to fetch reasons';
      })

      // Action
      .addCase(performResidentApprovalAction.pending, state => {
        state.actionLoading = true;
        state.actionError = null;
      })
      .addCase(performResidentApprovalAction.fulfilled, (state, action) => {
        state.actionLoading = false;
        const nextStatus =
          action.payload.verificationStatus ??
          (action.payload.action === 'approve'
            ? 'verified'
            : action.payload.action === 'reject'
              ? 'rejected'
              : 'info_requested');

        if (
          state.selectedDetail &&
          String(state.selectedDetail.id) === String(action.payload.id)
        ) {
          state.selectedDetail = {
            ...state.selectedDetail,
            status: nextStatus,
          };
        }

        if (
          action.payload.action === 'approve' ||
          action.payload.action === 'reject'
        ) {
          state.residents = state.residents.filter(
            item => String(item.id) !== String(action.payload.id),
          );
        } else {
          state.residents = state.residents.map(item =>
            String(item.id) === String(action.payload.id)
              ? { ...item, status: nextStatus }
              : item,
          );
        }
      })
      .addCase(performResidentApprovalAction.rejected, (state, action) => {
        state.actionLoading = false;
        state.actionError =
          action.payload || action.error.message || 'Failed to submit action';
      });
  },
});

export const { clearSelectedApprovalDetail } = approvalsSlice.actions;
export default approvalsSlice.reducer;
