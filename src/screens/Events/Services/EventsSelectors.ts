import { RootState } from '../../../stores/Store';

export const selectEventsList = (state: RootState) => state.events.events;

export const selectEventsLoading = (state: RootState) =>
  state.events.eventsLoading;

export const selectEventsRefreshing = (state: RootState) =>
  state.events.eventsRefreshing;

export const selectEventsLoadingMore = (state: RootState) =>
  state.events.eventsLoadingMore;

export const selectEventsError = (state: RootState) => state.events.eventsError;

export const selectEventsPagination = (state: RootState) =>
  state.events.eventsPagination;

export const selectCreateEventLoading = (state: RootState) =>
  state.events.createLoading;

export const selectCreateEventError = (state: RootState) =>
  state.events.createError;

export const selectSelectedEvent = (state: RootState) =>
  state.events.selectedEvent;

export const selectEventDetailLoading = (state: RootState) =>
  state.events.detailLoading;

export const selectEventDetailError = (state: RootState) =>
  state.events.detailError;

export const selectEventRegisterLoading = (state: RootState) =>
  state.events.registerLoading;

export const selectEventCancelRegisterLoading = (state: RootState) =>
  state.events.cancelRegisterLoading;

export const selectUpdateEventLoading = (state: RootState) =>
  state.events.updateLoading;

export const selectUpdateEventError = (state: RootState) =>
  state.events.updateError;
