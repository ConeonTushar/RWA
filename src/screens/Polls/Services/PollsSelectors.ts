import { RootState } from '../../../stores/Store';

export const selectPollsList = (state: RootState) => state.polls.polls;

export const selectPollsLoading = (state: RootState) =>
  state.polls.pollsLoading;

export const selectPollsRefreshing = (state: RootState) =>
  state.polls.pollsRefreshing;

export const selectPollsLoadingMore = (state: RootState) =>
  state.polls.pollsLoadingMore;

export const selectPollsError = (state: RootState) => state.polls.pollsError;

export const selectPollsPagination = (state: RootState) =>
  state.polls.pollsPagination;

export const selectCreatePollLoading = (state: RootState) =>
  state.polls.createLoading;

export const selectCreatePollError = (state: RootState) =>
  state.polls.createError;

export const selectPollResults = (state: RootState) => state.polls.pollResults;

export const selectPollResultsLoading = (state: RootState) =>
  state.polls.resultsLoading;

export const selectPollResultsError = (state: RootState) =>
  state.polls.resultsError;

export const selectPollAudienceOptions = (state: RootState) =>
  state.polls.audienceOptions;

export const selectPollAudienceLoading = (state: RootState) =>
  state.polls.audienceLoading;

export const selectPollAudienceError = (state: RootState) =>
  state.polls.audienceError;

export const selectUpdatingPollId = (state: RootState) =>
  state.polls.updatingPollId;
