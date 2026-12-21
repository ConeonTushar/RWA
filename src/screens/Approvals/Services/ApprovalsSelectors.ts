import { RootState } from '../../../stores/Store';

export const selectApprovalsSummary = (state: RootState) =>
  state.approvals.summary;

export const selectApprovalsTabs = (state: RootState) => state.approvals.tabs;

export const selectResidentApprovals = (state: RootState) =>
  state.approvals.residents;

export const selectResidentApprovalsPagination = (state: RootState) =>
  state.approvals.pagination;

export const selectResidentApprovalsLoading = (state: RootState) =>
  state.approvals.listLoading;

export const selectResidentApprovalsError = (state: RootState) =>
  state.approvals.listError;

export const selectResidentRequestDetail = (state: RootState) =>
  state.approvals.selectedDetail;

export const selectResidentRequestDetailLoading = (state: RootState) =>
  state.approvals.detailLoading;

export const selectApprovalReasonsByType =
  (type: 'info_requested' | 'rejected') => (state: RootState) =>
    state.approvals.reasonsByType[type];

export const selectApprovalReasonsLoading = (state: RootState) =>
  state.approvals.reasonsLoading;

export const selectApprovalActionLoading = (state: RootState) =>
  state.approvals.actionLoading;
