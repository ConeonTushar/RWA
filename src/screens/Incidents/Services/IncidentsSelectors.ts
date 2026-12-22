import { RootState } from '../../../stores/Store';

export const selectIncidents = (state: RootState) => state.incidents.incidents;

export const selectIncidentsPagination = (state: RootState) =>
  state.incidents.pagination;

export const selectIncidentsLoading = (state: RootState) =>
  state.incidents.incidentsLoading;

export const selectIncidentsError = (state: RootState) =>
  state.incidents.incidentsError;

export const selectIncidentDetail = (state: RootState) =>
  state.incidents.incidentDetail;

export const selectIncidentDetailLoading = (state: RootState) =>
  state.incidents.incidentDetailLoading;

export const selectIncidentDetailError = (state: RootState) =>
  state.incidents.incidentDetailError;

export const selectClosingIncident = (state: RootState) =>
  state.incidents.closingIncident;

export const selectCloseIncidentError = (state: RootState) =>
  state.incidents.closeIncidentError;
