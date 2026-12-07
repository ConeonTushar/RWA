import { RootState } from '../../../stores/Store';

export const selectComplaintsLoading = (state: RootState) =>
  state.complaints.loading;

export const selectComplaintsRefreshing = (state: RootState) =>
  state.complaints.refreshing;

export const selectComplaintsLoadingMore = (state: RootState) =>
  state.complaints.loadingMore;

export const selectComplaintsError = (state: RootState) =>
  state.complaints.error;

export const selectComplaintsList = (state: RootState) =>
  state.complaints.items;

export const selectComplaintsPagination = (state: RootState) =>
  state.complaints.pagination;

export const selectComplaintsStats = (state: RootState) =>
  state.complaints.stats;

export const selectComplaintDetailLoading = (state: RootState) =>
  state.complaints.detailLoading;

export const selectComplaintDetailError = (state: RootState) =>
  state.complaints.detailError;

export const selectSelectedComplaint = (state: RootState) =>
  state.complaints.selectedComplaint;
