import { RootState } from '../../../stores/Store';

export const selectSosAlerts = (state: RootState) => state.sos.alerts;
export const selectSosAlertsLoading = (state: RootState) =>
  state.sos.alertsLoading;
export const selectSosAlertsLoadingMore = (state: RootState) =>
  state.sos.alertsLoadingMore;
export const selectSosAlertsError = (state: RootState) => state.sos.alertsError;
export const selectSosPagination = (state: RootState) => state.sos.pagination;

export const selectSelectedSosAlert = (state: RootState) =>
  state.sos.selectedAlert;
export const selectSosDetailLoading = (state: RootState) =>
  state.sos.detailLoading;
export const selectSosDetailError = (state: RootState) => state.sos.detailError;

export const selectSosAcknowledging = (state: RootState) =>
  state.sos.acknowledging;
export const selectSosUpdatingStatus = (state: RootState) =>
  state.sos.updatingStatus;

export const selectSosContacts = (state: RootState) => state.sos.contacts;
export const selectSosContactsLoading = (state: RootState) =>
  state.sos.contactsLoading;
export const selectSosContactsError = (state: RootState) =>
  state.sos.contactsError;
