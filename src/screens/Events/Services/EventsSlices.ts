import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import {
  deleteData,
  getData,
  patchData,
  postData,
} from '../../../services/httpServices';
import { EVENTS_API_URLS } from './EventsConstants';
import {
  CreateEventPayload,
  CreateEventResponseData,
  EventApiItem,
  EventFilterParam,
  EventsListResult,
  EventsPagination,
  EventsState,
  FetchEventsParams,
  RegisterEventPayload,
  RegisterEventResponseData,
  UpdateEventPayload,
} from './EventsTypes';

const initialState: EventsState = {
  events: [],
  activeFilter: 'upcoming',
  eventsLoading: false,
  eventsRefreshing: false,
  eventsLoadingMore: false,
  eventsError: null,
  eventsPagination: null,
  createLoading: false,
  createError: null,
  selectedEvent: null,
  detailLoading: false,
  detailError: null,
  registerLoading: false,
  cancelRegisterLoading: false,
  registerError: null,
  updateLoading: false,
  updateError: null,
};

export const fetchEvents = createAsyncThunk(
  'events/fetchEvents',
  async (params: FetchEventsParams | undefined, { rejectWithValue }) => {
    const filter: EventFilterParam = params?.filter ?? 'upcoming';
    const page = params?.page ?? 1;
    const limit = params?.limit ?? 10;

    try {
      const result: any = await getData({
        url: EVENTS_API_URLS.LIST,
        params: { filter, page, limit },
        allowCallWithoutToken: false,
      });

      if (typeof result === 'string') {
        return rejectWithValue(result);
      }
      if (result?.status === false || result?.success === false) {
        return rejectWithValue(result?.message || 'Failed to fetch events');
      }

      const rawData = result?.data;
      let events: EventApiItem[] = [];
      let pagination: EventsPagination = {
        page,
        limit,
        totalRecords: 0,
        totalPages: 1,
      };

      if (Array.isArray(rawData)) {
        events = rawData;
        pagination = {
          page,
          limit,
          totalRecords: rawData.length,
          totalPages: rawData.length < limit ? page : page + 1,
        };
      } else if (rawData && typeof rawData === 'object') {
        if (Array.isArray(rawData.events)) {
          events = rawData.events;
        } else if (Array.isArray(rawData.items)) {
          events = rawData.items;
        } else if (Array.isArray(rawData.records)) {
          events = rawData.records;
        }
        if (rawData.pagination) {
          pagination = {
            page: rawData.pagination.page ?? page,
            limit: rawData.pagination.limit ?? limit,
            totalRecords: rawData.pagination.totalRecords ?? events.length,
            totalPages: rawData.pagination.totalPages ?? 1,
          };
        }
      }

      return {
        events,
        pagination,
        filter,
      } as EventsListResult;
    } catch (error: any) {
      return rejectWithValue(error?.message || 'Failed to fetch events');
    }
  },
);

export const fetchEventById = createAsyncThunk(
  'events/fetchEventById',
  async (eventId: number | string, { rejectWithValue }) => {
    try {
      const result: any = await getData({
        url: EVENTS_API_URLS.DETAIL(eventId),
        allowCallWithoutToken: false,
      });

      if (typeof result === 'string') {
        return rejectWithValue(result);
      }
      if (result?.status === false || result?.success === false) {
        return rejectWithValue(
          result?.message || 'Failed to fetch event details',
        );
      }

      const data = result?.data;
      if (!data) {
        return rejectWithValue('Event not found');
      }

      return data as EventApiItem;
    } catch (error: any) {
      return rejectWithValue(
        error?.message || 'Failed to fetch event details',
      );
    }
  },
);

export const createEvent = createAsyncThunk(
  'events/createEvent',
  async (payload: CreateEventPayload, { rejectWithValue }) => {
    try {
      const result: any = await postData({
        url: EVENTS_API_URLS.CREATE,
        body: payload,
        allowCallWithoutToken: false,
      });

      if (typeof result === 'string') {
        return rejectWithValue(result);
      }
      if (result?.status === false || result?.success === false) {
        return rejectWithValue(result?.message || 'Failed to create event');
      }

      const data = result?.data;
      if (!data) {
        return rejectWithValue('Invalid response from server');
      }

      return {
        data: data as CreateEventResponseData,
        message: result?.message as string | undefined,
      };
    } catch (error: any) {
      return rejectWithValue(error?.message || 'Failed to create event');
    }
  },
);

export const registerForEvent = createAsyncThunk(
  'events/registerForEvent',
  async (payload: RegisterEventPayload, { rejectWithValue }) => {
    try {
      const { eventId, residentName, attendeesCount } = payload;
      const result: any = await postData({
        url: EVENTS_API_URLS.REGISTER(eventId),
        body: { residentName, attendeesCount },
        allowCallWithoutToken: false,
      });

      if (typeof result === 'string') {
        return rejectWithValue(result);
      }
      if (result?.status === false || result?.success === false) {
        return rejectWithValue(
          result?.message || 'Failed to register for event',
        );
      }

      return {
        data: (result?.data ?? {
          eventId,
          registrationNo: '',
          status: 'confirmed',
        }) as RegisterEventResponseData,
        attendeesCount,
        message: result?.message as string | undefined,
      };
    } catch (error: any) {
      return rejectWithValue(error?.message || 'Failed to register for event');
    }
  },
);

export const cancelEventRegistration = createAsyncThunk(
  'events/cancelEventRegistration',
  async (eventId: number | string, { rejectWithValue }) => {
    try {
      const result: any = await deleteData({
        url: EVENTS_API_URLS.CANCEL_REGISTER(eventId),
        allowCallWithoutToken: false,
      });

      if (typeof result === 'string') {
        return rejectWithValue(result);
      }
      if (result?.status === false || result?.success === false) {
        return rejectWithValue(
          result?.message || 'Failed to cancel registration',
        );
      }

      return {
        eventId,
        message: result?.message as string | undefined,
      };
    } catch (error: any) {
      return rejectWithValue(
        error?.message || 'Failed to cancel registration',
      );
    }
  },
);

export const updateEvent = createAsyncThunk(
  'events/updateEvent',
  async (payload: UpdateEventPayload, { rejectWithValue }) => {
    try {
      const { eventId, ...body } = payload;
      const result: any = await patchData({
        url: EVENTS_API_URLS.UPDATE(eventId),
        body,
        allowCallWithoutToken: false,
      });

      if (typeof result === 'string') {
        return rejectWithValue(result);
      }
      if (result?.status === false || result?.success === false) {
        return rejectWithValue(result?.message || 'Failed to update event');
      }

      return {
        eventId,
        updates: body,
        message: result?.message as string | undefined,
      };
    } catch (error: any) {
      return rejectWithValue(error?.message || 'Failed to update event');
    }
  },
);

const eventsSlice = createSlice({
  name: 'events',
  initialState,
  reducers: {
    clearSelectedEvent: state => {
      state.selectedEvent = null;
      state.detailError = null;
      state.detailLoading = false;
      state.registerError = null;
    },
    clearEventsError: state => {
      state.eventsError = null;
      state.createError = null;
      state.detailError = null;
      state.registerError = null;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchEvents.pending, (state, action) => {
        const page = action.meta.arg?.page ?? 1;
        const isRefresh = action.meta.arg?.isRefresh ?? false;
        const filter = action.meta.arg?.filter ?? 'upcoming';

        state.activeFilter = filter;
        state.eventsError = null;
        if (isRefresh) {
          state.eventsRefreshing = true;
        } else if (page > 1) {
          state.eventsLoadingMore = true;
        } else {
          state.eventsLoading = true;
        }
      })
      .addCase(fetchEvents.fulfilled, (state, action) => {
        state.eventsLoading = false;
        state.eventsRefreshing = false;
        state.eventsLoadingMore = false;
        state.eventsPagination = action.payload.pagination;

        const page = action.payload.pagination.page;
        if (page <= 1) {
          state.events = action.payload.events;
        } else {
          const existingIds = new Set(state.events.map(item => String(item.id)));
          const incoming = action.payload.events.filter(
            item => !existingIds.has(String(item.id)),
          );
          state.events = [...state.events, ...incoming];
        }
      })
      .addCase(fetchEvents.rejected, (state, action) => {
        state.eventsLoading = false;
        state.eventsRefreshing = false;
        state.eventsLoadingMore = false;
        state.eventsError =
          (action.payload as string) || 'Failed to fetch events';
      })
      .addCase(fetchEventById.pending, state => {
        state.detailLoading = true;
        state.detailError = null;
      })
      .addCase(fetchEventById.fulfilled, (state, action) => {
        state.detailLoading = false;
        state.selectedEvent = action.payload;
      })
      .addCase(fetchEventById.rejected, (state, action) => {
        state.detailLoading = false;
        state.detailError =
          (action.payload as string) || 'Failed to fetch event details';
      })
      .addCase(createEvent.pending, state => {
        state.createLoading = true;
        state.createError = null;
      })
      .addCase(createEvent.fulfilled, (state, action) => {
        state.createLoading = false;
        const created = action.payload.data;
        const exists = state.events.some(
          item => String(item.id) === String(created.id),
        );
        if (!exists) {
          state.events = [created, ...state.events];
        }
      })
      .addCase(createEvent.rejected, (state, action) => {
        state.createLoading = false;
        state.createError =
          (action.payload as string) || 'Failed to create event';
      })
      .addCase(registerForEvent.pending, state => {
        state.registerLoading = true;
        state.registerError = null;
      })
      .addCase(registerForEvent.fulfilled, (state, action) => {
        state.registerLoading = false;
        const { data, attendeesCount } = action.payload;
        const targetId = String(data.eventId);

        if (
          state.selectedEvent &&
          String(state.selectedEvent.id) === targetId
        ) {
          state.selectedEvent = {
            ...state.selectedEvent,
            isRegistered: true,
            registrationNo: data.registrationNo,
            rsvpCount:
              (state.selectedEvent.rsvpCount ?? 0) + (attendeesCount || 1),
          };
        }

        state.events = state.events.map(item =>
          String(item.id) === targetId
            ? {
                ...item,
                isRegistered: true,
                registrationNo: data.registrationNo,
                rsvpCount: (item.rsvpCount ?? 0) + (attendeesCount || 1),
              }
            : item,
        );
      })
      .addCase(registerForEvent.rejected, (state, action) => {
        state.registerLoading = false;
        state.registerError =
          (action.payload as string) || 'Failed to register for event';
      })
      .addCase(cancelEventRegistration.pending, state => {
        state.cancelRegisterLoading = true;
        state.registerError = null;
      })
      .addCase(cancelEventRegistration.fulfilled, (state, action) => {
        state.cancelRegisterLoading = false;
        const targetId = String(action.payload.eventId);

        if (
          state.selectedEvent &&
          String(state.selectedEvent.id) === targetId
        ) {
          state.selectedEvent = {
            ...state.selectedEvent,
            isRegistered: false,
            registrationNo: null,
            rsvpCount: Math.max(0, (state.selectedEvent.rsvpCount ?? 1) - 1),
          };
        }

        state.events = state.events.map(item =>
          String(item.id) === targetId
            ? {
                ...item,
                isRegistered: false,
                registrationNo: null,
                rsvpCount: Math.max(0, (item.rsvpCount ?? 1) - 1),
              }
            : item,
        );
      })
      .addCase(cancelEventRegistration.rejected, (state, action) => {
        state.cancelRegisterLoading = false;
        state.registerError =
          (action.payload as string) || 'Failed to cancel registration';
      })
      .addCase(updateEvent.pending, state => {
        state.updateLoading = true;
        state.updateError = null;
      })
      .addCase(updateEvent.fulfilled, (state, action) => {
        state.updateLoading = false;
        const { eventId, updates } = action.payload;
        const targetId = String(eventId);

        if (
          state.selectedEvent &&
          String(state.selectedEvent.id) === targetId
        ) {
          state.selectedEvent = {
            ...state.selectedEvent,
            ...updates,
          };
        }

        state.events = state.events.map(item =>
          String(item.id) === targetId
            ? {
                ...item,
                ...updates,
              }
            : item,
        );
      })
      .addCase(updateEvent.rejected, (state, action) => {
        state.updateLoading = false;
        state.updateError =
          (action.payload as string) || 'Failed to update event';
      });
  },
});

export const { clearSelectedEvent, clearEventsError } = eventsSlice.actions;
export default eventsSlice.reducer;
