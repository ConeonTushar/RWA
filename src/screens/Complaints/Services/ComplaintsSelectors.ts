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

export const selectComplaintAssignees = (state: RootState) =>
  state.complaints.assignees;

export const selectComplaintAssigneesLoading = (state: RootState) =>
  state.complaints.assigneesLoading;

export const selectAssignComplaintLoading = (state: RootState) =>
  state.complaints.assignLoading;

export const selectUpdateComplaintLoading = (state: RootState) =>
  state.complaints.updateLoading;

export const selectUpdateComplaintError = (state: RootState) =>
  state.complaints.updateError;

export const selectCloseComplaintLoading = (state: RootState) =>
  state.complaints.closeLoading;

export const selectCloseComplaintError = (state: RootState) =>
  state.complaints.closeError;

export const selectAddNoteLoading = (state: RootState) =>
  state.complaints.addNoteLoading;

export const selectAddNoteError = (state: RootState) =>
  state.complaints.addNoteError;

export const selectComplaintsReportSummary = (state: RootState) =>
  state.complaints.reportSummary;

export const selectComplaintsReportSummaryLoading = (state: RootState) =>
  state.complaints.reportSummaryLoading;

export const selectComplaintsReportSummaryError = (state: RootState) =>
  state.complaints.reportSummaryError;
