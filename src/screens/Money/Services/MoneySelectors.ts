import { RootState } from '../../../stores/Store';

export const selectMoneyLoading = (state: RootState) => state.money.loading;

export const selectMoneyError = (state: RootState) => state.money.error;

export const selectFinancialOverview = (state: RootState) =>
  state.money.overview;

export const selectDuesLoading = (state: RootState) => state.money.duesLoading;

export const selectDuesLoadingMore = (state: RootState) =>
  state.money.duesLoadingMore;

export const selectDuesError = (state: RootState) => state.money.duesError;

export const selectDuesFlats = (state: RootState) => state.money.duesFlats;

export const selectDuesPagination = (state: RootState) =>
  state.money.duesPagination;

export const selectFlatLedger = (state: RootState) => state.money.flatLedger;

export const selectFlatLedgerLoading = (state: RootState) =>
  state.money.ledgerLoading;

export const selectFlatLedgerLoadingMore = (state: RootState) =>
  state.money.ledgerLoadingMore;

export const selectFlatLedgerError = (state: RootState) =>
  state.money.ledgerError;

export const selectRecordingPayment = (state: RootState) =>
  state.money.recordingPayment;

export const selectRecordPaymentError = (state: RootState) =>
  state.money.recordPaymentError;

export const selectChargeWaiverReasons = (state: RootState) =>
  state.money.chargeWaiverReasons;

export const selectChargeWaiverReasonsLoading = (state: RootState) =>
  state.money.chargeWaiverReasonsLoading;

export const selectChargeWaiverReasonsError = (state: RootState) =>
  state.money.chargeWaiverReasonsError;

export const selectCreatingAdjustment = (state: RootState) =>
  state.money.creatingAdjustment;

export const selectCreateAdjustmentError = (state: RootState) =>
  state.money.createAdjustmentError;
