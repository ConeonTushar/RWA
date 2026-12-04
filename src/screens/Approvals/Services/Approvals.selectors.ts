import { RootState } from '../../../stores/Store';

export const selectApprovalsLoading = (state: RootState) =>
  state.approvals.loading;

export const selectApprovalsError = (state: RootState) => state.approvals.error;

export const selectApprovalRequests = (state: RootState) =>
  state.approvals.requests;

export const selectApprovalsCounts = (state: RootState) =>
  state.approvals.counts;

export const selectApprovalsPagination = (state: RootState) =>
  state.approvals.pagination;

export const selectApprovalDetailLoading = (state: RootState) =>
  state.approvals.detailLoading;

export const selectApprovalDetailError = (state: RootState) =>
  state.approvals.detailError;

export const selectSelectedApprovalDetail = (state: RootState) =>
  state.approvals.selectedApprovalDetail;

export const selectSelectedPermissionDetail = (state: RootState) =>
  state.approvals.selectedPermissionDetail;

export const selectSelectedVendorDetail = (state: RootState) =>
  state.approvals.selectedVendorDetail;

export const selectApprovalUpdatingStatus = (state: RootState) =>
  state.approvals.updatingStatus;
