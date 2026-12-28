import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import {
  RWA_RESIDENTIAL_ACCESS_KEY,
  RWA_RESIDENTIAL_SECRET_KEY,
} from '@env';
import { getData, patchData, postData } from '../../../services/httpServices';
import { DAILY_HELP_API_URLS } from './DailyHelpConstants';
import {
  CheckExistingDailyHelperPayload,
  CheckExistingDailyHelperResponse,
  CreateDailyHelperPayload,
  DailyHelpApiItem,
  DailyHelpDetailData,
  DailyHelpDetailResponse,
  DailyHelpListResponse,
  DailyHelpPagination,
  DailyHelpPassData,
  DailyHelpPassResponse,
  DailyHelpState,
  DailyHelpSummary,
  DailyHelpWorkTypeOption,
  DailyHelpWorkTypesResponse,
  FetchDailyHelpersParams,
  UpdateDailyHelperStatusPayload,
} from './DailyHelpTypes';

const DEFAULT_SUMMARY: DailyHelpSummary = {
  pending: 0,
  approved: 0,
  rejected: 0,
  paused: 0,
  removed: 0,
};

const initialState: DailyHelpState = {
  workTypes: [],
  workTypesLoading: false,

  helpers: [],
  summary: DEFAULT_SUMMARY,
  pagination: null,
  listLoading: false,
  listError: null,

  helperDetail: null,
  detailLoading: false,
  detailError: null,

  passDetail: null,
  passLoading: false,
  passError: null,

  checkingExisting: false,
  creating: false,
  createError: null,

  updatingStatus: false,
  updateStatusError: null,
};

export const fetchDailyHelpers = createAsyncThunk<
  {
    helpers: DailyHelpApiItem[];
    summary: DailyHelpSummary;
    pagination: DailyHelpPagination | null;
  },
  FetchDailyHelpersParams | undefined,
  { rejectValue: string }
>('dailyHelp/fetchDailyHelpers', async (params, { rejectWithValue }) => {
  try {
    const queryParams: Record<string, any> = {
      page: params?.page ?? 1,
      limit: params?.limit ?? 20,
    };
    if (params?.status) {
      queryParams.status = params.status;
    }
    if (params?.search?.trim()) {
      queryParams.search = params.search.trim();
    }
    if (params?.workType) {
      queryParams.workType = params.workType;
    }

    const result: any = await getData({
      url: DAILY_HELP_API_URLS.LIST,
      params: queryParams,
      allowCallWithoutToken: false,
    });

    if (typeof result === 'string') {
      return rejectWithValue(result);
    }
    if (result?.status === false || result?.success === false) {
      return rejectWithValue(result?.message || 'Failed to fetch daily helpers');
    }

    const data = (result as DailyHelpListResponse)?.data;
    return {
      helpers: Array.isArray(data?.helpers) ? data.helpers : [],
      summary: data?.summary ?? DEFAULT_SUMMARY,
      pagination: data?.pagination ?? null,
    };
  } catch (error: any) {
    return rejectWithValue(error?.message || 'Failed to fetch daily helpers');
  }
});

export const fetchPendingDailyHelpApplications = createAsyncThunk<
  {
    helpers: DailyHelpApiItem[];
    summary: DailyHelpSummary;
    pagination: DailyHelpPagination | null;
  },
  { page?: number; limit?: number } | undefined,
  { rejectValue: string }
>(
  'dailyHelp/fetchPendingApplications',
  async (params, { rejectWithValue }) => {
    try {
      const result: any = await getData({
        url: DAILY_HELP_API_URLS.APPLICATIONS,
        params: {
          page: params?.page ?? 1,
          limit: params?.limit ?? 20,
        },
        allowCallWithoutToken: false,
      });

      if (typeof result === 'string') {
        return rejectWithValue(result);
      }
      if (result?.status === false || result?.success === false) {
        return rejectWithValue(
          result?.message || 'Failed to fetch pending applications',
        );
      }

      const data = (result as DailyHelpListResponse)?.data;
      return {
        helpers: Array.isArray(data?.helpers) ? data.helpers : [],
        summary: data?.summary ?? DEFAULT_SUMMARY,
        pagination: data?.pagination ?? null,
      };
    } catch (error: any) {
      return rejectWithValue(
        error?.message || 'Failed to fetch pending applications',
      );
    }
  },
);

export const fetchDailyHelperDetail = createAsyncThunk<
  DailyHelpDetailData,
  number | string,
  { rejectValue: string }
>('dailyHelp/fetchDailyHelperDetail', async (assignmentId, { rejectWithValue }) => {
  try {
    const result: any = await getData({
      url: DAILY_HELP_API_URLS.DETAIL(assignmentId),
      allowCallWithoutToken: false,
    });

    if (typeof result === 'string') {
      return rejectWithValue(result);
    }
    if (result?.status === false || result?.success === false) {
      return rejectWithValue(
        result?.message || 'Failed to fetch daily helper details',
      );
    }

    const data = (result as DailyHelpDetailResponse)?.data;
    if (!data) {
      return rejectWithValue('Invalid response from server');
    }
    return data;
  } catch (error: any) {
    return rejectWithValue(
      error?.message || 'Failed to fetch daily helper details',
    );
  }
});

export const checkExistingDailyHelper = createAsyncThunk<
  CheckExistingDailyHelperResponse['data'],
  CheckExistingDailyHelperPayload,
  { rejectValue: string }
>('dailyHelp/checkExistingDailyHelper', async (payload, { rejectWithValue }) => {
  try {
    const result: any = await postData({
      url: DAILY_HELP_API_URLS.CHECK_EXISTING,
      body: payload,
      allowCallWithoutToken: false,
    });

    if (typeof result === 'string') {
      return rejectWithValue(result);
    }
    if (result?.status === false || result?.success === false) {
      return rejectWithValue(
        result?.message || 'Failed to check existing helper',
      );
    }

    return (result as CheckExistingDailyHelperResponse)?.data;
  } catch (error: any) {
    return rejectWithValue(
      error?.message || 'Failed to check existing helper',
    );
  }
});

export const createDailyHelper = createAsyncThunk<
  DailyHelpPassData,
  CreateDailyHelperPayload,
  { rejectValue: string }
>('dailyHelp/createDailyHelper', async (payload, { rejectWithValue }) => {
  try {
    const result: any = await postData({
      url: DAILY_HELP_API_URLS.CREATE,
      body: payload,
      allowCallWithoutToken: false,
    });

    if (typeof result === 'string') {
      return rejectWithValue(result);
    }
    if (result?.status === false || result?.success === false) {
      return rejectWithValue(result?.message || 'Failed to add daily helper');
    }

    const data = (result as DailyHelpPassResponse)?.data;
    if (!data) {
      return rejectWithValue('Invalid response from server');
    }
    return data;
  } catch (error: any) {
    return rejectWithValue(error?.message || 'Failed to add daily helper');
  }
});

export const updateDailyHelperStatus = createAsyncThunk<
  DailyHelpPassData,
  UpdateDailyHelperStatusPayload,
  { rejectValue: string }
>(
  'dailyHelp/updateDailyHelperStatus',
  async ({ assignmentId, action, remarks }, { rejectWithValue }) => {
    try {
      const result: any = await patchData({
        url: DAILY_HELP_API_URLS.UPDATE_STATUS(assignmentId),
        body: {
          action,
          ...(remarks ? { remarks } : {}),
        },
        allowCallWithoutToken: false,
      });

      if (typeof result === 'string') {
        return rejectWithValue(result);
      }
      if (result?.status === false || result?.success === false) {
        return rejectWithValue(
          result?.message || 'Failed to update daily helper status',
        );
      }

      const data = (result as DailyHelpPassResponse)?.data;
      if (!data) {
        return rejectWithValue('Invalid response from server');
      }
      return data;
    } catch (error: any) {
      return rejectWithValue(
        error?.message || 'Failed to update daily helper status',
      );
    }
  },
);

export const fetchDailyHelperPass = createAsyncThunk<
  DailyHelpPassData,
  number | string,
  { rejectValue: string }
>('dailyHelp/fetchDailyHelperPass', async (assignmentId, { rejectWithValue }) => {
  try {
    const result: any = await getData({
      url: DAILY_HELP_API_URLS.PASS(assignmentId),
      allowCallWithoutToken: false,
    });

    if (typeof result === 'string') {
      return rejectWithValue(result);
    }
    if (result?.status === false || result?.success === false) {
      return rejectWithValue(
        result?.message || 'Failed to fetch access pass',
      );
    }

    const data = (result as DailyHelpPassResponse)?.data;
    if (!data) {
      return rejectWithValue('Invalid response from server');
    }
    return data;
  } catch (error: any) {
    return rejectWithValue(error?.message || 'Failed to fetch access pass');
  }
});

export const fetchDailyHelpWorkTypes = createAsyncThunk<
  DailyHelpWorkTypeOption[],
  { societyId?: number | string } | undefined,
  { rejectValue: string }
>('dailyHelp/fetchWorkTypes', async (params, { rejectWithValue }) => {
  try {
    const customHeaders: Record<string, string> = {};
    if (RWA_RESIDENTIAL_ACCESS_KEY) {
      customHeaders['x-access-key'] = RWA_RESIDENTIAL_ACCESS_KEY;
    }
    if (RWA_RESIDENTIAL_SECRET_KEY) {
      customHeaders['x-secret-key'] = RWA_RESIDENTIAL_SECRET_KEY;
    }

    const result: any = await getData({
      url: DAILY_HELP_API_URLS.WORK_TYPES,
      params: params?.societyId ? { societyId: params.societyId } : undefined,
      customHeaders:
        Object.keys(customHeaders).length > 0 ? customHeaders : undefined,
      allowCallWithoutToken: false,
    });

    if (typeof result === 'string') {
      return rejectWithValue(result);
    }
    if (result?.status === false || result?.success === false) {
      return rejectWithValue(result?.message || 'Failed to fetch work types');
    }

    const workTypes = (result as DailyHelpWorkTypesResponse)?.data?.workTypes;
    return Array.isArray(workTypes) ? workTypes : [];
  } catch (error: any) {
    return rejectWithValue(error?.message || 'Failed to fetch work types');
  }
});

const dailyHelpSlice = createSlice({
  name: 'dailyHelp',
  initialState,
  reducers: {
    clearDailyHelperDetail: state => {
      state.helperDetail = null;
      state.detailError = null;
    },
    clearDailyHelperPass: state => {
      state.passDetail = null;
      state.passError = null;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchDailyHelpWorkTypes.pending, state => {
        state.workTypesLoading = true;
      })
      .addCase(fetchDailyHelpWorkTypes.fulfilled, (state, action) => {
        state.workTypesLoading = false;
        state.workTypes = action.payload;
      })
      .addCase(fetchDailyHelpWorkTypes.rejected, state => {
        state.workTypesLoading = false;
      })

      .addCase(fetchDailyHelpers.pending, state => {
        state.listLoading = true;
        state.listError = null;
      })
      .addCase(fetchDailyHelpers.fulfilled, (state, action) => {
        state.listLoading = false;
        state.helpers = action.payload.helpers;
        state.summary = action.payload.summary;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchDailyHelpers.rejected, (state, action) => {
        state.listLoading = false;
        state.listError =
          action.payload ||
          action.error.message ||
          'Failed to fetch daily helpers';
      })

      .addCase(fetchPendingDailyHelpApplications.pending, state => {
        state.listLoading = true;
        state.listError = null;
      })
      .addCase(fetchPendingDailyHelpApplications.fulfilled, (state, action) => {
        state.listLoading = false;
        state.helpers = action.payload.helpers;
        state.summary = action.payload.summary;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchPendingDailyHelpApplications.rejected, (state, action) => {
        state.listLoading = false;
        state.listError =
          action.payload ||
          action.error.message ||
          'Failed to fetch pending applications';
      })

      .addCase(fetchDailyHelperDetail.pending, state => {
        state.detailLoading = true;
        state.detailError = null;
      })
      .addCase(fetchDailyHelperDetail.fulfilled, (state, action) => {
        state.detailLoading = false;
        state.helperDetail = action.payload;
      })
      .addCase(fetchDailyHelperDetail.rejected, (state, action) => {
        state.detailLoading = false;
        state.detailError =
          action.payload ||
          action.error.message ||
          'Failed to fetch daily helper details';
      })

      .addCase(checkExistingDailyHelper.pending, state => {
        state.checkingExisting = true;
      })
      .addCase(checkExistingDailyHelper.fulfilled, state => {
        state.checkingExisting = false;
      })
      .addCase(checkExistingDailyHelper.rejected, state => {
        state.checkingExisting = false;
      })

      .addCase(createDailyHelper.pending, state => {
        state.creating = true;
        state.createError = null;
      })
      .addCase(createDailyHelper.fulfilled, (state, action) => {
        state.creating = false;
        state.passDetail = action.payload;
      })
      .addCase(createDailyHelper.rejected, (state, action) => {
        state.creating = false;
        state.createError =
          action.payload ||
          action.error.message ||
          'Failed to add daily helper';
      })

      .addCase(updateDailyHelperStatus.pending, state => {
        state.updatingStatus = true;
        state.updateStatusError = null;
      })
      .addCase(updateDailyHelperStatus.fulfilled, (state, action) => {
        state.updatingStatus = false;
        const updated = action.payload;
        state.helpers = state.helpers.map(item =>
          item.assignmentId === updated.assignmentId
            ? { ...item, ...updated }
            : item,
        );
        if (state.helperDetail?.assignmentId === updated.assignmentId) {
          state.helperDetail = { ...state.helperDetail, ...updated };
        }
        state.passDetail = updated;
      })
      .addCase(updateDailyHelperStatus.rejected, (state, action) => {
        state.updatingStatus = false;
        state.updateStatusError =
          action.payload ||
          action.error.message ||
          'Failed to update daily helper status';
      })

      .addCase(fetchDailyHelperPass.pending, state => {
        state.passLoading = true;
        state.passError = null;
      })
      .addCase(fetchDailyHelperPass.fulfilled, (state, action) => {
        state.passLoading = false;
        state.passDetail = action.payload;
      })
      .addCase(fetchDailyHelperPass.rejected, (state, action) => {
        state.passLoading = false;
        state.passError =
          action.payload ||
          action.error.message ||
          'Failed to fetch access pass';
      });
  },
});

export const { clearDailyHelperDetail, clearDailyHelperPass } =
  dailyHelpSlice.actions;

export default dailyHelpSlice.reducer;
