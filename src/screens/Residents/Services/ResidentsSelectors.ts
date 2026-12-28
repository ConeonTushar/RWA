import { RootState } from '../../../stores/Store';

export const selectResidentUsers = (state: RootState) => state.residents.users;

export const selectResidentsPagination = (state: RootState) =>
  state.residents.pagination;

export const selectResidentsLoading = (state: RootState) =>
  state.residents.loading;

export const selectResidentsError = (state: RootState) =>
  state.residents.error;

export const selectSelectedResident = (state: RootState) =>
  state.residents.selectedResident;

export const selectResidentDetailLoading = (state: RootState) =>
  state.residents.detailLoading;

export const selectResidentDetailError = (state: RootState) =>
  state.residents.detailError;
