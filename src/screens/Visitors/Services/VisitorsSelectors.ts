import { RootState } from '../../../stores/Store';

export const selectVisitors = (state: RootState) => state.visitors.visitors;

export const selectVisitorsPagination = (state: RootState) =>
  state.visitors.pagination;

export const selectVisitorsLoading = (state: RootState) =>
  state.visitors.loading;

export const selectVisitorsError = (state: RootState) => state.visitors.error;

export const selectVisitorDetail = (state: RootState) =>
  state.visitors.visitorDetail;

export const selectVisitorDetailLoading = (state: RootState) =>
  state.visitors.detailLoading;

export const selectVisitorDetailError = (state: RootState) =>
  state.visitors.detailError;
