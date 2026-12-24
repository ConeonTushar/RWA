import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { getData, patchData, postData } from '../../../services/httpServices';
import { COMPLAINTS_API_URLS } from './ComplaintsConstants';
import {
  AddComplaintNotePayload,
  AssignComplaintPayload,
  AssigneeOption,
  ComplaintsListPayload,
  ComplaintsReportSummaryData,
  ComplaintsState,
  FetchComplaintsParams,
  FetchComplaintsReportSummaryParams,
  UpdateComplaintPayload,
  mapApiComplaintToItem,
} from './ComplaintsTypes';

const initialState: ComplaintsState = {
  loading: false,
  refreshing: false,
  loadingMore: false,
  error: null,
  items: [],
  pagination: {
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
    hasNextPage: false,
  },
  stats: null,
  detailLoading: false,
  detailError: null,
  selectedComplaint: null,
  assignees: [],
  assigneesLoading: false,
  assignLoading: false,
  assignError: null,
  updateLoading: false,
  updateError: null,
  closeLoading: false,
  closeError: null,
  addNoteLoading: false,
  addNoteError: null,
  reportSummary: null,
  reportSummaryLoading: false,
  reportSummaryError: null,
};

const extractComplaintsArray = (payload: any): any[] => {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.complaints)) return payload.complaints;
  if (Array.isArray(payload?.items)) return payload.items;
  if (Array.isArray(payload?.rows)) return payload.rows;
  if (Array.isArray(payload?.results)) return payload.results;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.data?.complaints)) return payload.data.complaints;
  if (Array.isArray(payload?.data?.items)) return payload.data.items;
  if (Array.isArray(payload?.data?.rows)) return payload.data.rows;
  return [];
};

export const fetchComplaints = createAsyncThunk<
  ComplaintsListPayload & { page: number },
  FetchComplaintsParams | void,
  { rejectValue: string }
>('complaints/fetchComplaints', async (params, { rejectWithValue }) => {
  const page = params?.page ?? 1;
  const limit = params?.limit ?? 10;

  try {
    const result: any = await getData({
      url: COMPLAINTS_API_URLS.LIST,
      params: { page, limit },
      allowCallWithoutToken: false,
    });

    if (typeof result === 'string') {
      return rejectWithValue(result);
    }
    if (result?.status === false || result?.success === false) {
      return rejectWithValue(result?.message || 'Failed to fetch complaints');
    }

    const dataRoot = result?.data ?? result;
    const rawItems = extractComplaintsArray(dataRoot);
    const items = rawItems.map(mapApiComplaintToItem);

    const meta =
      dataRoot?.pagination ?? result?.pagination ?? dataRoot?.meta ?? {};
    const total = Number(
      meta?.total ?? meta?.totalRecords ?? dataRoot?.total ?? items.length,
    );
    const totalPages = Number(
      meta?.totalPages ??
        meta?.total_pages ??
        (limit > 0 ? Math.max(1, Math.ceil(total / limit)) : 1),
    );
    const currentPage = Number(meta?.page ?? meta?.currentPage ?? page);
    const hasNextPage =
      typeof meta?.hasNextPage === 'boolean'
        ? meta.hasNextPage
        : currentPage < totalPages || rawItems.length >= limit;

    const rawStats =
      dataRoot?.stats ?? dataRoot?.summary ?? result?.stats ?? null;
    const stats = rawStats
      ? {
          openCount: Number(rawStats?.openCount ?? rawStats?.open ?? 0),
          inProgressCount: Number(
            rawStats?.inProgressCount ??
              rawStats?.in_progress ??
              rawStats?.inProgress ??
              0,
          ),
          overdueCount: Number(
            rawStats?.overdueCount ?? rawStats?.overdue ?? 0,
          ),
        }
      : null;

    return {
      page: currentPage,
      items,
      pagination: {
        page: currentPage,
        limit,
        total,
        totalPages,
        hasNextPage,
      },
      stats,
    };
  } catch (error: any) {
    return rejectWithValue(error?.message || 'Failed to fetch complaints');
  }
});

export const fetchComplaintsReportSummary = createAsyncThunk<
  ComplaintsReportSummaryData,
  FetchComplaintsReportSummaryParams,
  { rejectValue: string }
>(
  'complaints/fetchComplaintsReportSummary',
  async ({ month, year }, { rejectWithValue }) => {
    try {
      const result: any = await getData({
        url: COMPLAINTS_API_URLS.REPORT_SUMMARY,
        params: { month, year },
        allowCallWithoutToken: false,
      });

      if (typeof result === 'string') {
        return rejectWithValue(result);
      }
      if (result?.status === false || result?.success === false) {
        return rejectWithValue(
          result?.message || 'Failed to fetch complaint summary',
        );
      }

      const data = result?.data;
      if (!data) {
        return rejectWithValue('Complaint summary data not found');
      }

      return data as ComplaintsReportSummaryData;
    } catch (error: any) {
      return rejectWithValue(
        error?.message || 'Failed to fetch complaint summary',
      );
    }
  },
);

export const fetchComplaintSummary = createAsyncThunk<
  ReturnType<typeof mapApiComplaintToItem>,
  string | number,
  { rejectValue: string }
>(
  'complaints/fetchComplaintSummary',
  async (complaintId, { rejectWithValue }) => {
    try {
      const result: any = await getData({
        url: COMPLAINTS_API_URLS.SUMMARY(complaintId),
        allowCallWithoutToken: false,
      });

      if (typeof result === 'string') {
        return rejectWithValue(result);
      }
      if (result?.status === false || result?.success === false) {
        return rejectWithValue(
          result?.message || 'Failed to fetch complaint summary',
        );
      }

      const rawDetail =
        result?.data?.complaint ??
        result?.data?.summary ??
        result?.data ??
        result?.complaint ??
        result;

      return mapApiComplaintToItem(rawDetail);
    } catch (error: any) {
      return rejectWithValue(
        error?.message || 'Failed to fetch complaint summary',
      );
    }
  },
);

export const fetchComplaintAssignees = createAsyncThunk<
  AssigneeOption[],
  void,
  { rejectValue: string }
>('complaints/fetchComplaintAssignees', async (_, { rejectWithValue }) => {
  try {
    const result: any = await getData({
      url: COMPLAINTS_API_URLS.ASSIGNEE_OPTIONS,
      allowCallWithoutToken: false,
    });

    if (typeof result === 'string') {
      return rejectWithValue(result);
    }
    if (result?.status === false || result?.success === false) {
      return rejectWithValue(
        result?.message || 'Failed to fetch assignee options',
      );
    }

    const rawList = Array.isArray(result?.data)
      ? result.data
      : Array.isArray(result)
      ? result
      : [];

    return rawList.map((item: any) => ({
      id: Number(item?.id),
      name: String(item?.name ?? ''),
      department: item?.department ? String(item.department) : undefined,
    }));
  } catch (error: any) {
    return rejectWithValue(
      error?.message || 'Failed to fetch assignee options',
    );
  }
});

export const assignComplaint = createAsyncThunk<
  any,
  AssignComplaintPayload,
  { rejectValue: string }
>('complaints/assignComplaint', async (payload, { rejectWithValue }) => {
  try {
    const { complaintId, assignedTo, priority, dueBy, note, notifyResident } =
      payload;
    const result: any = await patchData({
      url: COMPLAINTS_API_URLS.ASSIGN(complaintId),
      body: {
        assignedTo,
        priority,
        ...(dueBy ? { dueBy } : {}),
        ...(note ? { note } : {}),
        notifyResident,
      },
      allowCallWithoutToken: false,
    });

    if (typeof result === 'string') {
      return rejectWithValue(result);
    }
    if (result?.status === false || result?.success === false) {
      return rejectWithValue(result?.message || 'Failed to assign complaint');
    }

    return result;
  } catch (error: any) {
    return rejectWithValue(error?.message || 'Failed to assign complaint');
  }
});

export const updateComplaint = createAsyncThunk<
  any,
  UpdateComplaintPayload,
  { rejectValue: string }
>('complaints/updateComplaint', async (payload, { rejectWithValue }) => {
  try {
    const {
      complaintId,
      status,
      note,
      proofPhotosVideos,
      cost,
      notifyResident,
    } = payload;
    const result: any = await patchData({
      url: COMPLAINTS_API_URLS.UPDATE(complaintId),
      body: {
        status,
        ...(note ? { note } : {}),
        ...(proofPhotosVideos && proofPhotosVideos.length > 0
          ? { proofPhotosVideos }
          : {}),
        ...(cost !== undefined ? { cost } : {}),
        notifyResident,
      },
      allowCallWithoutToken: false,
    });

    if (typeof result === 'string') {
      return rejectWithValue(result);
    }
    if (result?.status === false || result?.success === false) {
      return rejectWithValue(result?.message || 'Failed to update complaint');
    }

    return result;
  } catch (error: any) {
    return rejectWithValue(error?.message || 'Failed to update complaint');
  }
});

export const closeComplaint = createAsyncThunk<
  any,
  string | number,
  { rejectValue: string }
>('complaints/closeComplaint', async (complaintId, { rejectWithValue }) => {
  try {
    const result: any = await patchData({
      url: COMPLAINTS_API_URLS.CLOSE(complaintId),
      body: {},
      allowCallWithoutToken: false,
    });

    if (typeof result === 'string') {
      return rejectWithValue(result);
    }
    if (result?.status === false || result?.success === false) {
      return rejectWithValue(result?.message || 'Failed to close complaint');
    }

    return result;
  } catch (error: any) {
    return rejectWithValue(error?.message || 'Failed to close complaint');
  }
});

export const addComplaintNote = createAsyncThunk<
  any,
  AddComplaintNotePayload,
  { rejectValue: string }
>('complaints/addComplaintNote', async (payload, { rejectWithValue }) => {
  try {
    const numericId = Number(payload.complaintId);
    const result: any = await postData({
      url: COMPLAINTS_API_URLS.ADD_NOTES,
      body: {
        complaintId: Number.isNaN(numericId) ? payload.complaintId : numericId,
        note: payload.note,
      },
      allowCallWithoutToken: false,
    });

    if (typeof result === 'string') {
      return rejectWithValue(result);
    }
    if (result?.status === false || result?.success === false) {
      return rejectWithValue(result?.message || 'Failed to add note');
    }

    return result;
  } catch (error: any) {
    return rejectWithValue(error?.message || 'Failed to add note');
  }
});

const complaintsSlice = createSlice({
  name: 'complaints',
  initialState,
  reducers: {
    clearComplaintsError: state => {
      state.error = null;
      state.detailError = null;
    },
    clearSelectedComplaint: state => {
      state.selectedComplaint = null;
      state.detailError = null;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchComplaints.pending, (state, action) => {
        const arg = action.meta.arg;
        const page = arg?.page ?? 1;
        state.error = null;
        if (arg?.isRefresh) {
          state.refreshing = true;
        } else if (page > 1) {
          state.loadingMore = true;
        } else {
          state.loading = true;
        }
      })
      .addCase(fetchComplaints.fulfilled, (state, action) => {
        state.loading = false;
        state.refreshing = false;
        state.loadingMore = false;
        state.pagination = action.payload.pagination;
        if (action.payload.stats) {
          state.stats = action.payload.stats;
        }
        if (action.payload.page > 1) {
          const existingIds = new Set(state.items.map(item => item.id));
          const nextItems = action.payload.items.filter(
            item => !existingIds.has(item.id),
          );
          state.items = [...state.items, ...nextItems];
        } else {
          state.items = action.payload.items;
        }
      })
      .addCase(fetchComplaints.rejected, (state, action) => {
        state.loading = false;
        state.refreshing = false;
        state.loadingMore = false;
        state.error = action.payload || 'Failed to fetch complaints';
      })
      .addCase(fetchComplaintSummary.pending, state => {
        state.detailLoading = true;
        state.detailError = null;
      })
      .addCase(fetchComplaintSummary.fulfilled, (state, action) => {
        state.detailLoading = false;
        state.selectedComplaint = action.payload;
      })
      .addCase(fetchComplaintSummary.rejected, (state, action) => {
        state.detailLoading = false;
        state.detailError =
          action.payload || 'Failed to fetch complaint summary';
      })
      .addCase(fetchComplaintAssignees.pending, state => {
        state.assigneesLoading = true;
      })
      .addCase(fetchComplaintAssignees.fulfilled, (state, action) => {
        state.assigneesLoading = false;
        state.assignees = action.payload;
      })
      .addCase(fetchComplaintAssignees.rejected, state => {
        state.assigneesLoading = false;
      })
      .addCase(assignComplaint.pending, state => {
        state.assignLoading = true;
        state.assignError = null;
      })
      .addCase(assignComplaint.fulfilled, state => {
        state.assignLoading = false;
      })
      .addCase(assignComplaint.rejected, (state, action) => {
        state.assignLoading = false;
        state.assignError = action.payload || 'Failed to assign complaint';
      })
      .addCase(updateComplaint.pending, state => {
        state.updateLoading = true;
        state.updateError = null;
      })
      .addCase(updateComplaint.fulfilled, state => {
        state.updateLoading = false;
      })
      .addCase(updateComplaint.rejected, (state, action) => {
        state.updateLoading = false;
        state.updateError = action.payload || 'Failed to update complaint';
      })
      .addCase(closeComplaint.pending, state => {
        state.closeLoading = true;
        state.closeError = null;
      })
      .addCase(closeComplaint.fulfilled, state => {
        state.closeLoading = false;
      })
      .addCase(closeComplaint.rejected, (state, action) => {
        state.closeLoading = false;
        state.closeError = action.payload || 'Failed to close complaint';
      })
      .addCase(addComplaintNote.pending, state => {
        state.addNoteLoading = true;
        state.addNoteError = null;
      })
      .addCase(addComplaintNote.fulfilled, state => {
        state.addNoteLoading = false;
      })
      .addCase(addComplaintNote.rejected, (state, action) => {
        state.addNoteLoading = false;
        state.addNoteError = action.payload || 'Failed to add note';
      })
      .addCase(fetchComplaintsReportSummary.pending, state => {
        state.reportSummaryLoading = true;
        state.reportSummaryError = null;
      })
      .addCase(fetchComplaintsReportSummary.fulfilled, (state, action) => {
        state.reportSummaryLoading = false;
        state.reportSummary = action.payload;
      })
      .addCase(fetchComplaintsReportSummary.rejected, (state, action) => {
        state.reportSummaryLoading = false;
        state.reportSummaryError =
          action.payload || 'Failed to fetch complaint summary';
      });
  },
});

export const { clearComplaintsError, clearSelectedComplaint } =
  complaintsSlice.actions;
export default complaintsSlice.reducer;
