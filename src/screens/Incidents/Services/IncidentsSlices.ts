import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { getData, patchData } from '../../../services/httpServices';
import { INCIDENTS_API_URLS } from './IncidentsConstants';
import {
  ApiIncidentItem,
  CloseIncidentPayload,
  CloseIncidentResponse,
  FetchIncidentsParams,
  IncidentDetailResponse,
  IncidentsListResponse,
  IncidentsPagination,
  IncidentsState,
} from './IncidentsTypes';

const initialState: IncidentsState = {
  incidents: [],
  pagination: null,
  incidentsLoading: false,
  incidentsError: null,
  incidentDetail: null,
  incidentDetailLoading: false,
  incidentDetailError: null,
  closingIncident: false,
  closeIncidentError: null,
};

export const fetchIncidents = createAsyncThunk<
  { incidents: ApiIncidentItem[]; pagination: IncidentsPagination | null },
  FetchIncidentsParams | undefined,
  { rejectValue: string }
>('incidents/fetchIncidents', async (params, { rejectWithValue }) => {
  try {
    const result: any = await getData({
      url: INCIDENTS_API_URLS.LIST,
      params,
      allowCallWithoutToken: false,
    });

    if (typeof result === 'string') {
      return rejectWithValue(result);
    }
    if (result?.status === false || result?.success === false) {
      return rejectWithValue(result?.message || 'Failed to fetch incidents');
    }

    const data = (result as IncidentsListResponse)?.data;
    const incidents = Array.isArray(data?.incidents) ? data.incidents : [];
    const pagination = data?.pagination ?? null;

    return { incidents, pagination };
  } catch (error: any) {
    return rejectWithValue(error?.message || 'Failed to fetch incidents');
  }
});

export const fetchIncidentDetail = createAsyncThunk<
  ApiIncidentItem,
  number | string,
  { rejectValue: string }
>('incidents/fetchIncidentDetail', async (incidentId, { rejectWithValue }) => {
  try {
    const result: any = await getData({
      url: INCIDENTS_API_URLS.DETAIL(incidentId),
      allowCallWithoutToken: false,
    });

    if (typeof result === 'string') {
      return rejectWithValue(result);
    }
    if (result?.status === false || result?.success === false) {
      return rejectWithValue(
        result?.message || 'Failed to fetch incident details',
      );
    }

    const data = (result as IncidentDetailResponse)?.data;
    if (!data) {
      return rejectWithValue('Invalid response from server');
    }
    return data;
  } catch (error: any) {
    return rejectWithValue(
      error?.message || 'Failed to fetch incident details',
    );
  }
});

export const closeIncident = createAsyncThunk<
  ApiIncidentItem,
  CloseIncidentPayload,
  { rejectValue: string }
>('incidents/closeIncident', async (payload, { rejectWithValue }) => {
  try {
    const result: any = await patchData({
      url: INCIDENTS_API_URLS.CLOSE(payload.id),
      body: {
        outcome: payload.outcome,
        note: payload.note,
      },
      allowCallWithoutToken: false,
    });

    if (typeof result === 'string') {
      return rejectWithValue(result);
    }
    if (result?.status === false || result?.success === false) {
      return rejectWithValue(result?.message || 'Failed to close incident');
    }

    const data = (result as CloseIncidentResponse)?.data;
    if (!data) {
      return rejectWithValue('Invalid response from server');
    }
    return data;
  } catch (error: any) {
    return rejectWithValue(error?.message || 'Failed to close incident');
  }
});

const incidentsSlice = createSlice({
  name: 'incidents',
  initialState,
  reducers: {
    clearIncidentDetail: state => {
      state.incidentDetail = null;
      state.incidentDetailError = null;
      state.incidentDetailLoading = false;
      state.closeIncidentError = null;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchIncidents.pending, state => {
        state.incidentsLoading = true;
        state.incidentsError = null;
      })
      .addCase(fetchIncidents.fulfilled, (state, action) => {
        state.incidentsLoading = false;
        const page = action.meta.arg?.page ?? 1;
        if (page > 1) {
          const existingIds = new Set(state.incidents.map(item => item.id));
          const nextItems = action.payload.incidents.filter(
            item => !existingIds.has(item.id),
          );
          state.incidents = [...state.incidents, ...nextItems];
        } else {
          state.incidents = action.payload.incidents;
        }
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchIncidents.rejected, (state, action) => {
        state.incidentsLoading = false;
        state.incidentsError =
          action.payload || 'Failed to fetch incidents';
      })
      .addCase(fetchIncidentDetail.pending, state => {
        state.incidentDetailLoading = true;
        state.incidentDetailError = null;
      })
      .addCase(fetchIncidentDetail.fulfilled, (state, action) => {
        state.incidentDetailLoading = false;
        state.incidentDetail = action.payload;
      })
      .addCase(fetchIncidentDetail.rejected, (state, action) => {
        state.incidentDetailLoading = false;
        state.incidentDetailError =
          action.payload || 'Failed to fetch incident details';
      })
      .addCase(closeIncident.pending, state => {
        state.closingIncident = true;
        state.closeIncidentError = null;
      })
      .addCase(closeIncident.fulfilled, (state, action) => {
        state.closingIncident = false;
        state.incidentDetail = action.payload;
        state.incidents = state.incidents.map(item =>
          item.id === action.payload.id ? action.payload : item,
        );
      })
      .addCase(closeIncident.rejected, (state, action) => {
        state.closingIncident = false;
        state.closeIncidentError =
          action.payload || 'Failed to close incident';
      });
  },
});

export const { clearIncidentDetail } = incidentsSlice.actions;
export default incidentsSlice.reducer;
