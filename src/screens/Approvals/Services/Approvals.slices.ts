import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { getData, patchData } from '../../../services/httpServices';
import { APPROVALS_API_URLS } from './Approvals.constants';
import {
  ApprovalsResponseData,
  ApprovalsState,
  UpdateApprovalStatusPayload,
} from './Approvals.types';

const initialState: ApprovalsState = {
  loading: false,
  error: null,
  requests: [],
  counts: null,
  pagination: null,
  detailLoading: false,
  detailError: null,
  selectedApprovalDetail: null,
  selectedPermissionDetail: null,
  selectedVendorDetail: null,
  updatingStatus: false,
};

export interface FetchApprovalsParams {
  page?: number;
  limit?: number;
  status?: string;
  sourceModule?: string;
}

export const fetchApprovals = createAsyncThunk(
  'approvals/fetchApprovals',
  async (params: FetchApprovalsParams | undefined, { rejectWithValue }) => {
    try {
      const result: any = await getData({
        url: APPROVALS_API_URLS.APPROVALS,
        params,
        allowCallWithoutToken: false,
      });

      if (typeof result === 'string') {
        return rejectWithValue(result);
      }
      if (result?.status === false || result?.success === false) {
        return rejectWithValue(
          result?.message || 'Failed to fetch approval requests',
        );
      }
      return (result?.data ?? result) as ApprovalsResponseData;
    } catch (error: any) {
      return rejectWithValue(
        error?.message || 'Failed to fetch approval requests',
      );
    }
  },
);

export const fetchApprovalDetail = createAsyncThunk(
  'approvals/fetchApprovalDetail',
  async (id: number | string, { rejectWithValue }) => {
    try {
      const result: any = await getData({
        url: APPROVALS_API_URLS.APPROVAL_DETAIL(id),
        allowCallWithoutToken: false,
      });

      if (typeof result === 'string') {
        return rejectWithValue(result);
      }
      if (result?.status === false || result?.success === false) {
        return rejectWithValue(
          result?.message || 'Failed to fetch approval details',
        );
      }
      return result?.data?.request ?? result?.data ?? result;
    } catch (error: any) {
      return rejectWithValue(
        error?.message || 'Failed to fetch approval details',
      );
    }
  },
);

export const fetchPermissionDetail = createAsyncThunk(
  'approvals/fetchPermissionDetail',
  async (id: number | string, { rejectWithValue }) => {
    try {
      const result: any = await getData({
        url: APPROVALS_API_URLS.PERMISSION_DETAIL(id),
        allowCallWithoutToken: false,
      });

      if (typeof result === 'string') {
        return rejectWithValue(result);
      }
      if (result?.status === false || result?.success === false) {
        return rejectWithValue(
          result?.message || 'Failed to fetch permission details',
        );
      }
      return result?.data ?? result;
    } catch (error: any) {
      return rejectWithValue(
        error?.message || 'Failed to fetch permission details',
      );
    }
  },
);

export const fetchVendorDetail = createAsyncThunk(
  'approvals/fetchVendorDetail',
  async (id: number | string, { rejectWithValue }) => {
    try {
      const result: any = await getData({
        url: APPROVALS_API_URLS.VENDOR_DETAIL(id),
        allowCallWithoutToken: false,
      });

      if (typeof result === 'string') {
        return rejectWithValue(result);
      }
      if (result?.status === false || result?.success === false) {
        return rejectWithValue(
          result?.message || 'Failed to fetch vendor details',
        );
      }
      return result?.data ?? result;
    } catch (error: any) {
      return rejectWithValue(
        error?.message || 'Failed to fetch vendor details',
      );
    }
  },
);

export const updateApprovalStatus = createAsyncThunk(
  'approvals/updateApprovalStatus',
  async (payload: UpdateApprovalStatusPayload, { rejectWithValue }) => {
    try {
      const { id, status, region, reason, rejectionReason, message } = payload;
      const body: Record<string, any> = { status };
      if (region) {
        body.region = region;
      }
      if (reason) {
        body.reason = reason;
      }
      if (rejectionReason) {
        body.rejectionReason = rejectionReason;
      }
      if (message) {
        body.message = message;
      }

      const result: any = await patchData({
        url: APPROVALS_API_URLS.UPDATE_APPROVAL_STATUS(id),
        body,
        allowCallWithoutToken: false,
      });

      if (typeof result === 'string') {
        return rejectWithValue(result);
      }
      if (result?.status === false || result?.success === false) {
        return rejectWithValue(
          result?.message || 'Failed to update approval status',
        );
      }
      return {
        id,
        status,
        data: result?.data ?? result,
        message: result?.message,
      };
    } catch (error: any) {
      return rejectWithValue(
        error?.message || 'Failed to update approval status',
      );
    }
  },
);

const approvalsSlice = createSlice({
  name: 'approvals',
  initialState,
  reducers: {
    clearApprovalsError: state => {
      state.error = null;
    },
    clearSelectedApprovalDetail: state => {
      state.selectedApprovalDetail = null;
      state.detailError = null;
    },
    clearSelectedPermissionDetail: state => {
      state.selectedPermissionDetail = null;
      state.detailError = null;
    },
    clearSelectedVendorDetail: state => {
      state.selectedVendorDetail = null;
      state.detailError = null;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchApprovals.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchApprovals.fulfilled, (state, action) => {
        state.loading = false;
        state.requests = action.payload?.requests ?? [];
        state.counts = action.payload?.counts ?? null;
        state.pagination = action.payload?.pagination ?? null;
      })
      .addCase(fetchApprovals.rejected, (state, action) => {
        state.loading = false;
        state.error =
          (action.payload as string) || 'Failed to fetch approval requests';
      })
      .addCase(fetchApprovalDetail.pending, state => {
        state.detailLoading = true;
        state.detailError = null;
      })
      .addCase(fetchApprovalDetail.fulfilled, (state, action) => {
        state.detailLoading = false;
        state.selectedApprovalDetail = action.payload;
      })
      .addCase(fetchApprovalDetail.rejected, (state, action) => {
        state.detailLoading = false;
        state.detailError =
          (action.payload as string) || 'Failed to fetch approval details';
      })
      .addCase(fetchPermissionDetail.pending, state => {
        state.detailLoading = true;
        state.detailError = null;
      })
      .addCase(fetchPermissionDetail.fulfilled, (state, action) => {
        state.detailLoading = false;
        state.selectedPermissionDetail = action.payload;
      })
      .addCase(fetchPermissionDetail.rejected, (state, action) => {
        state.detailLoading = false;
        state.detailError =
          (action.payload as string) || 'Failed to fetch permission details';
      })
      .addCase(fetchVendorDetail.pending, state => {
        state.detailLoading = true;
        state.detailError = null;
      })
      .addCase(fetchVendorDetail.fulfilled, (state, action) => {
        state.detailLoading = false;
        state.selectedVendorDetail = action.payload;
      })
      .addCase(fetchVendorDetail.rejected, (state, action) => {
        state.detailLoading = false;
        state.detailError =
          (action.payload as string) || 'Failed to fetch vendor details';
      })
      .addCase(updateApprovalStatus.pending, state => {
        state.updatingStatus = true;
        state.error = null;
      })
      .addCase(updateApprovalStatus.fulfilled, (state, action) => {
        state.updatingStatus = false;
        const { id, status } = action.payload;
        state.requests = state.requests.map(req =>
          String(req.id) === String(id) ? { ...req, status } : req,
        );
        if (
          state.selectedApprovalDetail &&
          String(state.selectedApprovalDetail.id) === String(id)
        ) {
          state.selectedApprovalDetail = {
            ...state.selectedApprovalDetail,
            status,
          };
        }
      })
      .addCase(updateApprovalStatus.rejected, (state, action) => {
        state.updatingStatus = false;
        state.error =
          (action.payload as string) || 'Failed to update approval status';
      });
  },
});

export const {
  clearApprovalsError,
  clearSelectedApprovalDetail,
  clearSelectedPermissionDetail,
  clearSelectedVendorDetail,
} = approvalsSlice.actions;
export default approvalsSlice.reducer;
