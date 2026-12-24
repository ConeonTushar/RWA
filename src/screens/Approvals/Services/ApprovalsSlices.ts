import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { getData, patchData } from '../../../services/httpServices';
import { APPROVALS_API_URLS } from './ApprovalsConstants';
import {
  ApprovalReasonOption,
  ApprovalsPagination,
  ApprovalsState,
  ApprovalsSummaryItem,
  ApprovalsTabsCount,
  FetchBusinessByIdParams,
  FetchBusinessesParams,
  FetchResidentApprovalsParams,
  FetchVendorRequestsParams,
  LocalBusinessItem,
  ResidentApprovalActionPayload,
  ResidentApprovalDetail,
  ResidentApprovalListItem,
  UpdateBusinessPayload,
  VendorApprovalListItem,
  VendorRequestActionPayload,
  VendorRequestDetail,
  VendorRequestsPagination,
} from './ApprovalsTypes';

const initialState: ApprovalsState = {
  summary: [],
  tabs: null,

  residents: [],
  vendors: [],
  approvalBusinesses: [],
  pagination: null,
  listLoading: false,
  listError: null,

  vendorRequests: [],
  vendorRequestsPagination: null,
  vendorRequestsLoading: false,
  vendorRequestsError: null,

  selectedDetail: null,
  detailLoading: false,
  detailError: null,

  selectedVendorDetail: null,
  vendorDetailLoading: false,
  vendorDetailError: null,

  vendorActionLoading: false,
  vendorActionError: null,

  reasonsByType: {
    info_requested: [],
    rejected: [],
  },
  reasonsLoading: false,
  reasonsError: null,

  actionLoading: false,
  actionError: null,

  businesses: [],
  businessesLoading: false,
  businessesError: null,

  selectedBusiness: null,
  businessDetailLoading: false,
  businessDetailError: null,

  businessActionLoading: false,
  businessActionError: null,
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
    vendors: VendorApprovalListItem[];
    businesses: LocalBusinessItem[];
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

      const vendors: VendorApprovalListItem[] = Array.isArray(data?.vendors)
        ? data.vendors
        : [];

      const businesses: LocalBusinessItem[] = Array.isArray(data?.businesses)
        ? data.businesses
        : [];

      const pagination = data?.pagination ?? result?.pagination ?? null;

      return {
        summary,
        tabs,
        residents: list,
        vendors,
        businesses,
        pagination,
      };
    } catch (error: any) {
      return rejectWithValue(
        error?.message || 'Failed to fetch resident approvals',
      );
    }
  },
);

export const fetchVendorRequests = createAsyncThunk<
  {
    requests: VendorApprovalListItem[];
    pagination: VendorRequestsPagination | null;
  },
  FetchVendorRequestsParams,
  { rejectValue: string }
>(
  'approvals/fetchVendorRequests',
  async (
    { societyId, page = 1, limit = 20, status, serviceType, search },
    { rejectWithValue },
  ) => {
    try {
      const params: Record<string, any> = { page, limit };
      if (status) params.status = status;
      if (serviceType) params.serviceType = serviceType;
      if (search && search.trim()) params.search = search.trim();

      const result: any = await getData({
        url: APPROVALS_API_URLS.MERCHANT_REQUESTS(societyId),
        params,
        allowCallWithoutToken: false,
      });

      const err = isErrorResponse(result);
      if (err) return rejectWithValue(err);

      const data = result?.data ?? result;
      const rawRequests: any[] = Array.isArray(data?.requests)
        ? data.requests
        : [];

      const requests: VendorApprovalListItem[] = rawRequests.map(item => ({
        requestId: item.request_id ?? item.requestId ?? item.id,
        merchantId: item.merchant_id ?? item.merchantId,
        merchantCode: item.merchant_code ?? item.merchantCode ?? null,
        societyId: item.society_id ?? item.societyId ?? societyId,
        fullName: item.full_name ?? item.fullName ?? 'Unknown Vendor',
        shopName: item.shop_name ?? item.shopName ?? null,
        phoneNumber:
          item.business_mobile ?? item.mobile ?? item.phoneNumber ?? null,
        profileImage: item.profile_photo_url ?? item.profileImage ?? null,
        businessType: item.business_type ?? item.businessType ?? null,
        serviceType: item.service_type ?? item.serviceType ?? null,
        businessAddress: item.business_address ?? item.businessAddress ?? null,
        status: item.status ?? null,
      }));

      const pagination: VendorRequestsPagination | null =
        data?.pagination ?? null;

      return { requests, pagination };
    } catch (error: any) {
      return rejectWithValue(
        error?.message || 'Failed to fetch vendor requests',
      );
    }
  },
);

export const performVendorRequestAction = createAsyncThunk<
  {
    requestId: number | string;
    action: 'approve' | 'reject';
    message: string;
  },
  VendorRequestActionPayload,
  { rejectValue: string }
>(
  'approvals/performVendorRequestAction',
  async (
    { requestId, action, reviewedBy, rejectionReason },
    { rejectWithValue },
  ) => {
    try {
      const body: Record<string, any> = {
        action,
        reviewedBy,
      };
      if (action === 'reject' && rejectionReason) {
        body.rejectionReason = rejectionReason;
      }

      const result: any = await patchData({
        url: APPROVALS_API_URLS.MERCHANT_REQUEST_ACTION(requestId),
        body,
        allowCallWithoutToken: false,
      });

      const err = isErrorResponse(result);
      if (err) return rejectWithValue(err);

      return {
        requestId,
        action,
        message:
          result?.message ||
          (action === 'approve'
            ? 'Vendor request approved successfully'
            : 'Vendor request rejected successfully'),
      };
    } catch (error: any) {
      return rejectWithValue(
        error?.message || 'Failed to update vendor request',
      );
    }
  },
);

export const fetchVendorRequestDetail = createAsyncThunk<
  VendorRequestDetail,
  number | string,
  { rejectValue: string }
>('approvals/fetchVendorRequestDetail', async (id, { rejectWithValue }) => {
  try {
    const result: any = await getData({
      url: APPROVALS_API_URLS.MERCHANT_DETAIL(id),
      allowCallWithoutToken: false,
    });

    const err = isErrorResponse(result);
    if (err) return rejectWithValue(err);

    const detail = result?.data?.merchant ?? result?.data ?? result;
    return detail as VendorRequestDetail;
  } catch (error: any) {
    return rejectWithValue(
      error?.message || 'Failed to fetch vendor request detail',
    );
  }
});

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

export const fetchBusinesses = createAsyncThunk<
  LocalBusinessItem[],
  FetchBusinessesParams | undefined,
  { rejectValue: string }
>(
  'approvals/fetchBusinesses',
  async (paramsInput = {}, { rejectWithValue }) => {
    try {
      const { status, search, societyId } = paramsInput;
      const params: Record<string, any> = {};
      if (status) params.status = status;
      if (search && search.trim()) params.search = search.trim();
      if (societyId !== undefined && societyId !== null && societyId !== '') {
        params.societyId = societyId;
      }

      const result: any = await getData({
        url: APPROVALS_API_URLS.BUSINESSES_LIST,
        params,
        allowCallWithoutToken: false,
      });

      const err = isErrorResponse(result);
      if (err) return rejectWithValue(err);

      const data = result?.data ?? result;
      if (Array.isArray(data)) {
        return data as LocalBusinessItem[];
      }

      const yourBusinesses: LocalBusinessItem[] = Array.isArray(
        data?.yourBusinesses,
      )
        ? data.yourBusinesses
        : [];
      const otherBusinesses: LocalBusinessItem[] = Array.isArray(
        data?.otherBusinesses,
      )
        ? data.otherBusinesses
        : [];

      if (yourBusinesses.length > 0 || otherBusinesses.length > 0) {
        return [...yourBusinesses, ...otherBusinesses];
      }

      const fallbackList = data?.items ?? data?.businesses ?? data?.rows ?? [];
      return Array.isArray(fallbackList)
        ? (fallbackList as LocalBusinessItem[])
        : [];
    } catch (error: any) {
      return rejectWithValue(
        error?.message || 'Failed to fetch local businesses',
      );
    }
  },
);

export const fetchBusinessById = createAsyncThunk<
  LocalBusinessItem,
  FetchBusinessByIdParams,
  { rejectValue: string }
>(
  'approvals/fetchBusinessById',
  async ({ id, societyId }, { rejectWithValue }) => {
    try {
      const params: Record<string, any> = {};
      if (societyId !== undefined && societyId !== null && societyId !== '') {
        params.societyId = societyId;
      }

      const result: any = await getData({
        url: APPROVALS_API_URLS.BUSINESS_DETAIL(id),
        params,
        allowCallWithoutToken: false,
      });

      const err = isErrorResponse(result);
      if (err) return rejectWithValue(err);

      const detail = result?.data ?? result;
      return detail as LocalBusinessItem;
    } catch (error: any) {
      return rejectWithValue(
        error?.message || 'Failed to fetch business details',
      );
    }
  },
);

export const updateBusinessStatus = createAsyncThunk<
  {
    id: number | string;
    status?: string;
    isVerified?: boolean;
    message?: string;
  },
  UpdateBusinessPayload,
  { rejectValue: string }
>(
  'approvals/updateBusinessStatus',
  async ({ id, status, isVerified, societyId }, { rejectWithValue }) => {
    try {
      const body: Record<string, any> = {};
      if (status !== undefined) body.status = status;
      if (isVerified !== undefined) body.isVerified = isVerified;
      if (societyId !== undefined && societyId !== null && societyId !== '') {
        body.societyId = societyId;
      }

      const result: any = await patchData({
        url: APPROVALS_API_URLS.UPDATE_BUSINESS(id),
        body,
        allowCallWithoutToken: false,
      });

      const err = isErrorResponse(result);
      if (err) return rejectWithValue(err);

      return {
        id,
        status,
        isVerified,
        message: result?.message || 'Business updated successfully',
      };
    } catch (error: any) {
      return rejectWithValue(
        error?.message || 'Failed to update business status',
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
    clearSelectedVendorDetail: state => {
      state.selectedVendorDetail = null;
      state.vendorDetailError = null;
    },
    clearSelectedBusinessDetail: state => {
      state.selectedBusiness = null;
      state.businessDetailError = null;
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
        state.vendors = action.payload.vendors;
        state.approvalBusinesses = action.payload.businesses;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchResidentApprovals.rejected, (state, action) => {
        state.listLoading = false;
        state.listError =
          action.payload || action.error.message || 'Failed to fetch residents';
      })

      // Vendor / Merchant Requests List
      .addCase(fetchVendorRequests.pending, state => {
        state.vendorRequestsLoading = true;
        state.vendorRequestsError = null;
      })
      .addCase(fetchVendorRequests.fulfilled, (state, action) => {
        state.vendorRequestsLoading = false;
        state.vendorRequests = action.payload.requests;
        state.vendorRequestsPagination = action.payload.pagination;
      })
      .addCase(fetchVendorRequests.rejected, (state, action) => {
        state.vendorRequestsLoading = false;
        state.vendorRequestsError =
          action.payload ||
          action.error.message ||
          'Failed to fetch vendor requests';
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

      // Vendor Detail
      .addCase(fetchVendorRequestDetail.pending, state => {
        state.vendorDetailLoading = true;
        state.vendorDetailError = null;
      })
      .addCase(fetchVendorRequestDetail.fulfilled, (state, action) => {
        state.vendorDetailLoading = false;
        state.selectedVendorDetail = action.payload;
      })
      .addCase(fetchVendorRequestDetail.rejected, (state, action) => {
        state.vendorDetailLoading = false;
        state.vendorDetailError =
          action.payload ||
          action.error.message ||
          'Failed to fetch vendor request detail';
      })

      // Vendor Approve / Reject Action
      .addCase(performVendorRequestAction.pending, state => {
        state.vendorActionLoading = true;
        state.vendorActionError = null;
      })
      .addCase(performVendorRequestAction.fulfilled, (state, action) => {
        state.vendorActionLoading = false;
        const targetId = String(action.payload.requestId);
        state.vendorRequests = state.vendorRequests.filter(
          item =>
            String(item.requestId ?? item.merchantId) !== targetId,
        );
        state.vendors = state.vendors.filter(
          item =>
            String(item.requestId ?? item.merchantId) !== targetId,
        );
      })
      .addCase(performVendorRequestAction.rejected, (state, action) => {
        state.vendorActionLoading = false;
        state.vendorActionError =
          action.payload ||
          action.error.message ||
          'Failed to update vendor request';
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
      })

      // Local Businesses List
      .addCase(fetchBusinesses.pending, state => {
        state.businessesLoading = true;
        state.businessesError = null;
      })
      .addCase(fetchBusinesses.fulfilled, (state, action) => {
        state.businessesLoading = false;
        state.businesses = action.payload;
      })
      .addCase(fetchBusinesses.rejected, (state, action) => {
        state.businessesLoading = false;
        state.businessesError =
          action.payload ||
          action.error.message ||
          'Failed to fetch local businesses';
      })

      // Local Business Detail
      .addCase(fetchBusinessById.pending, state => {
        state.businessDetailLoading = true;
        state.businessDetailError = null;
      })
      .addCase(fetchBusinessById.fulfilled, (state, action) => {
        state.businessDetailLoading = false;
        state.selectedBusiness = action.payload;
      })
      .addCase(fetchBusinessById.rejected, (state, action) => {
        state.businessDetailLoading = false;
        state.businessDetailError =
          action.payload ||
          action.error.message ||
          'Failed to fetch business details';
      })

      // Update Business Status
      .addCase(updateBusinessStatus.pending, state => {
        state.businessActionLoading = true;
        state.businessActionError = null;
      })
      .addCase(updateBusinessStatus.fulfilled, (state, action) => {
        state.businessActionLoading = false;
        const { id, status, isVerified } = action.payload;

        if (
          state.selectedBusiness &&
          String(state.selectedBusiness.id) === String(id)
        ) {
          state.selectedBusiness = {
            ...state.selectedBusiness,
            ...(status !== undefined ? { status } : {}),
            ...(isVerified !== undefined ? { isVerified } : {}),
          };
        }

        state.businesses = state.businesses.map(item =>
          String(item.id) === String(id)
            ? {
                ...item,
                ...(status !== undefined ? { status } : {}),
                ...(isVerified !== undefined ? { isVerified } : {}),
              }
            : item,
        );
      })
      .addCase(updateBusinessStatus.rejected, (state, action) => {
        state.businessActionLoading = false;
        state.businessActionError =
          action.payload ||
          action.error.message ||
          'Failed to update business status';
      });
  },
});

export const {
  clearSelectedApprovalDetail,
  clearSelectedBusinessDetail,
  clearSelectedVendorDetail,
} = approvalsSlice.actions;
export default approvalsSlice.reducer;
