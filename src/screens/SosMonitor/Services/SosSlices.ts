import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { getData, patchData } from '../../../services/httpServices';
import { SOS_API_URLS } from './SosConstants';
import {
  AcknowledgeSosPayload,
  FetchSosAlertsParams,
  FetchSosContactsParams,
  SosAlertItem,
  SosContactItem,
  SosPagination,
  SosState,
  UpdateSosStatusPayload,
} from './SosTypes';

const DEFAULT_PAGINATION: SosPagination = {
  page: 1,
  limit: 20,
  total: 0,
  totalPages: 1,
};

const initialState: SosState = {
  alerts: [],
  alertsLoading: false,
  alertsLoadingMore: false,
  alertsError: null,
  pagination: DEFAULT_PAGINATION,
  selectedAlert: null,
  detailLoading: false,
  detailError: null,
  acknowledging: false,
  acknowledgeError: null,
  updatingStatus: false,
  updateStatusError: null,
  contacts: [],
  contactsLoading: false,
  contactsError: null,
};

const isApiFailure = (result: any): string | null => {
  if (typeof result === 'string') {
    return result;
  }
  if (!result || result?.status === false || result?.success === false) {
    return result?.message || 'Request failed';
  }
  return null;
};

const normalizeAlertList = (result: any): SosAlertItem[] => {
  const raw =
    result?.data?.alerts ??
    result?.data?.items ??
    result?.alerts ??
    result?.data ??
    result;
  return Array.isArray(raw) ? raw : [];
};

const normalizePagination = (
  result: any,
  fallbackPage: number,
  fallbackLimit: number,
  itemCount: number,
): SosPagination => {
  const meta =
    result?.pagination ??
    result?.data?.pagination ??
    result?.meta ??
    result?.data?.meta;

  const page = Number(meta?.page ?? meta?.currentPage ?? fallbackPage) || 1;
  const limit = Number(meta?.limit ?? meta?.perPage ?? fallbackLimit) || 20;
  const total = Number(meta?.total ?? meta?.totalItems ?? itemCount) || 0;
  const totalPages =
    Number(meta?.totalPages ?? meta?.total_pages) ||
    Math.max(1, Math.ceil(total / limit));

  return { page, limit, total, totalPages };
};

const normalizeAlertDetail = (result: any): SosAlertItem | null => {
  const raw = result?.data?.alert ?? result?.alert ?? result?.data ?? result;
  if (!raw || typeof raw !== 'object') {
    return null;
  }
  const responses =
    raw.responses ??
    raw.acknowledgements ??
    result?.data?.responses ??
    result?.responses;
  if (Array.isArray(responses) && !raw.responses) {
    return { ...raw, responses };
  }
  return raw as SosAlertItem;
};

const normalizeContacts = (result: any): SosContactItem[] => {
  const raw =
    result?.data?.contacts ??
    result?.contacts ??
    result?.data?.emergency_contacts ??
    result?.data ??
    result;
  if (!Array.isArray(raw)) {
    return [];
  }
  return raw.filter(
    (item: SosContactItem) => item?.is_active !== 0 && item?.is_active !== false,
  );
};

export const fetchSosAlerts = createAsyncThunk<
  { alerts: SosAlertItem[]; pagination: SosPagination; page: number },
  FetchSosAlertsParams,
  { rejectValue: string }
>('sos/fetchSosAlerts', async (params, { rejectWithValue }) => {
  try {
    const queryParams: Record<string, string | number> = {
      society_id: params.society_id,
      page: params.page ?? 1,
      limit: params.limit ?? 20,
    };
    if (params.alert_status && params.alert_status !== 'all') {
      queryParams.alert_status = params.alert_status;
    }

    const result: any = await getData({
      url: SOS_API_URLS.LIST_ALERTS,
      params: queryParams,
      allowCallWithoutToken: false,
    });

    const failure = isApiFailure(result);
    if (failure) {
      return rejectWithValue(failure);
    }

    const alerts = normalizeAlertList(result);
    const page = Number(queryParams.page);
    const limit = Number(queryParams.limit);
    const pagination = normalizePagination(result, page, limit, alerts.length);

    return { alerts, pagination, page };
  } catch (error: any) {
    return rejectWithValue(error?.message || 'Failed to fetch SOS alerts');
  }
});

export const fetchSosAlertDetail = createAsyncThunk<
  SosAlertItem,
  number | string,
  { rejectValue: string }
>('sos/fetchSosAlertDetail', async (sosId, { rejectWithValue }) => {
  try {
    const result: any = await getData({
      url: SOS_API_URLS.ALERT_DETAIL(sosId),
      allowCallWithoutToken: false,
    });

    const failure = isApiFailure(result);
    if (failure) {
      return rejectWithValue(failure);
    }

    const detail = normalizeAlertDetail(result);
    if (!detail) {
      return rejectWithValue('SOS alert details not found');
    }
    return detail;
  } catch (error: any) {
    return rejectWithValue(
      error?.message || 'Failed to fetch SOS alert details',
    );
  }
});

export const acknowledgeSosAlert = createAsyncThunk<
  { sosId: number | string; alert: SosAlertItem | null; ack_status: string; response_note?: string },
  AcknowledgeSosPayload,
  { rejectValue: string }
>('sos/acknowledgeSosAlert', async (payload, { rejectWithValue }) => {
  try {
    const body: Record<string, any> = {
      ack_status: payload.ack_status,
    };
    if (payload.response_note?.trim()) {
      body.response_note = payload.response_note.trim();
    }
    if (payload.recipient_role) {
      body.recipient_role = payload.recipient_role;
    }
    if (payload.actor_id !== undefined) {
      body.actor_id = payload.actor_id;
    }

    const result: any = await patchData({
      url: SOS_API_URLS.ACKNOWLEDGE_ALERT(payload.sosId),
      body,
      allowCallWithoutToken: false,
    });

    const failure = isApiFailure(result);
    if (failure) {
      return rejectWithValue(failure);
    }

    return {
      sosId: payload.sosId,
      alert: normalizeAlertDetail(result),
      ack_status: payload.ack_status,
      response_note: payload.response_note?.trim(),
    };
  } catch (error: any) {
    return rejectWithValue(error?.message || 'Failed to acknowledge SOS alert');
  }
});

export const updateSosAlertStatus = createAsyncThunk<
  { sosId: number | string; alert: SosAlertItem | null; alert_status: string; reason?: string },
  UpdateSosStatusPayload,
  { rejectValue: string }
>('sos/updateSosAlertStatus', async (payload, { rejectWithValue }) => {
  try {
    const body: Record<string, any> = {
      alert_status: payload.alert_status,
    };
    if (payload.reason?.trim()) {
      body.reason = payload.reason.trim();
    }

    const result: any = await patchData({
      url: SOS_API_URLS.UPDATE_STATUS(payload.sosId),
      body,
      allowCallWithoutToken: false,
    });

    const failure = isApiFailure(result);
    if (failure) {
      return rejectWithValue(failure);
    }

    return {
      sosId: payload.sosId,
      alert: normalizeAlertDetail(result),
      alert_status: payload.alert_status,
      reason: payload.reason?.trim(),
    };
  } catch (error: any) {
    return rejectWithValue(error?.message || 'Failed to update SOS status');
  }
});

export const fetchSosContacts = createAsyncThunk<
  SosContactItem[],
  FetchSosContactsParams,
  { rejectValue: string }
>('sos/fetchSosContacts', async (params, { rejectWithValue }) => {
  try {
    const queryParams: Record<string, string | number> = {
      society_id: params.society_id,
    };
    if (params.member_id !== undefined && params.member_id !== '') {
      queryParams.member_id = params.member_id;
    }

    const result: any = await getData({
      url: SOS_API_URLS.CONTACTS,
      params: queryParams,
      allowCallWithoutToken: false,
    });

    const failure = isApiFailure(result);
    if (failure) {
      return rejectWithValue(failure);
    }

    return normalizeContacts(result);
  } catch (error: any) {
    return rejectWithValue(
      error?.message || 'Failed to fetch emergency contacts',
    );
  }
});

const sosSlice = createSlice({
  name: 'sos',
  initialState,
  reducers: {
    clearSosErrors: state => {
      state.alertsError = null;
      state.detailError = null;
      state.acknowledgeError = null;
      state.updateStatusError = null;
      state.contactsError = null;
    },
    clearSelectedSosAlert: state => {
      state.selectedAlert = null;
      state.detailError = null;
    },
  },
  extraReducers: builder => {
    builder
      // Fetch SOS Alerts List
      .addCase(fetchSosAlerts.pending, (state, action) => {
        const isLoadMore = (action.meta.arg.page ?? 1) > 1;
        if (isLoadMore) {
          state.alertsLoadingMore = true;
        } else {
          state.alertsLoading = true;
        }
        state.alertsError = null;
      })
      .addCase(fetchSosAlerts.fulfilled, (state, action) => {
        state.alertsLoading = false;
        state.alertsLoadingMore = false;
        state.pagination = action.payload.pagination;
        if (action.payload.page > 1) {
          const existingIds = new Set(state.alerts.map(a => String(a.id)));
          const nextItems = action.payload.alerts.filter(
            a => !existingIds.has(String(a.id)),
          );
          state.alerts = [...state.alerts, ...nextItems];
        } else {
          state.alerts = action.payload.alerts;
        }
      })
      .addCase(fetchSosAlerts.rejected, (state, action) => {
        state.alertsLoading = false;
        state.alertsLoadingMore = false;
        state.alertsError = action.payload || 'Failed to fetch SOS alerts';
      })

      // Fetch SOS Alert Detail
      .addCase(fetchSosAlertDetail.pending, state => {
        state.detailLoading = true;
        state.detailError = null;
      })
      .addCase(fetchSosAlertDetail.fulfilled, (state, action) => {
        state.detailLoading = false;
        state.selectedAlert = action.payload;
      })
      .addCase(fetchSosAlertDetail.rejected, (state, action) => {
        state.detailLoading = false;
        state.detailError =
          action.payload || 'Failed to fetch SOS alert details';
      })

      // Acknowledge SOS Alert
      .addCase(acknowledgeSosAlert.pending, state => {
        state.acknowledging = true;
        state.acknowledgeError = null;
      })
      .addCase(acknowledgeSosAlert.fulfilled, (state, action) => {
        state.acknowledging = false;
        const { sosId, alert, ack_status, response_note } = action.payload;
        if (state.selectedAlert && String(state.selectedAlert.id) === String(sosId)) {
          state.selectedAlert = {
            ...state.selectedAlert,
            ...(alert || {}),
            ack_status,
            response_note: response_note ?? state.selectedAlert.response_note,
            guard_response: state.selectedAlert.guard_response
              ? {
                  ...state.selectedAlert.guard_response,
                  ...(alert?.guard_response || {}),
                  status: alert?.guard_response?.status ?? ack_status,
                  response_note:
                    response_note ??
                    alert?.guard_response?.response_note ??
                    state.selectedAlert.guard_response.response_note,
                }
              : alert?.guard_response,
          };
        }
        state.alerts = state.alerts.map(item =>
          String(item.id) === String(sosId)
            ? {
                ...item,
                ...(alert || {}),
                ack_status,
                response_note: response_note ?? item.response_note,
              }
            : item,
        );
      })
      .addCase(acknowledgeSosAlert.rejected, (state, action) => {
        state.acknowledging = false;
        state.acknowledgeError =
          action.payload || 'Failed to acknowledge SOS alert';
      })

      // Update SOS Alert Status
      .addCase(updateSosAlertStatus.pending, state => {
        state.updatingStatus = true;
        state.updateStatusError = null;
      })
      .addCase(updateSosAlertStatus.fulfilled, (state, action) => {
        state.updatingStatus = false;
        const { sosId, alert, alert_status, reason } = action.payload;
        if (state.selectedAlert && String(state.selectedAlert.id) === String(sosId)) {
          state.selectedAlert = {
            ...state.selectedAlert,
            ...(alert || {}),
            alert_status,
            status: alert_status,
            reason: reason ?? state.selectedAlert.reason,
            banner: state.selectedAlert.banner
              ? {
                  ...state.selectedAlert.banner,
                  ...(alert?.banner || {}),
                  status: alert?.banner?.status ?? alert_status,
                }
              : alert?.banner,
          };
        }
        state.alerts = state.alerts.map(item =>
          String(item.id) === String(sosId)
            ? {
                ...item,
                ...(alert || {}),
                alert_status,
                status: alert_status,
                reason: reason ?? item.reason,
              }
            : item,
        );
      })
      .addCase(updateSosAlertStatus.rejected, (state, action) => {
        state.updatingStatus = false;
        state.updateStatusError =
          action.payload || 'Failed to update SOS status';
      })

      // Fetch SOS Contacts
      .addCase(fetchSosContacts.pending, state => {
        state.contactsLoading = true;
        state.contactsError = null;
      })
      .addCase(fetchSosContacts.fulfilled, (state, action) => {
        state.contactsLoading = false;
        state.contacts = action.payload;
      })
      .addCase(fetchSosContacts.rejected, (state, action) => {
        state.contactsLoading = false;
        state.contactsError =
          action.payload || 'Failed to fetch emergency contacts';
      });
  },
});

export const { clearSosErrors, clearSelectedSosAlert } = sosSlice.actions;
export default sosSlice.reducer;
