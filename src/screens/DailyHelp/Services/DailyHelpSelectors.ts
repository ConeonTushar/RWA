import { RootState } from '../../../stores/Store';

export const selectDailyHelpers = (state: RootState) => state.dailyHelp.helpers;
export const selectDailyHelpSummary = (state: RootState) =>
  state.dailyHelp.summary;
export const selectDailyHelpPagination = (state: RootState) =>
  state.dailyHelp.pagination;
export const selectDailyHelpListLoading = (state: RootState) =>
  state.dailyHelp.listLoading;
export const selectDailyHelpListError = (state: RootState) =>
  state.dailyHelp.listError;

export const selectDailyHelperDetail = (state: RootState) =>
  state.dailyHelp.helperDetail;
export const selectDailyHelperDetailLoading = (state: RootState) =>
  state.dailyHelp.detailLoading;
export const selectDailyHelperDetailError = (state: RootState) =>
  state.dailyHelp.detailError;

export const selectDailyHelperPass = (state: RootState) =>
  state.dailyHelp.passDetail;
export const selectDailyHelperPassLoading = (state: RootState) =>
  state.dailyHelp.passLoading;

export const selectDailyHelpWorkTypes = (state: RootState) =>
  state.dailyHelp.workTypes;
export const selectDailyHelpWorkTypesLoading = (state: RootState) =>
  state.dailyHelp.workTypesLoading;

export const selectCheckingExistingDailyHelper = (state: RootState) =>
  state.dailyHelp.checkingExisting;
export const selectCreatingDailyHelper = (state: RootState) =>
  state.dailyHelp.creating;
export const selectUpdatingDailyHelperStatus = (state: RootState) =>
  state.dailyHelp.updatingStatus;
