import { RootState } from '../../../stores/Store';

export const selectNoticeMenuLoading = (state: RootState) =>
  state.notices.menuLoading;

export const selectNoticeMenuError = (state: RootState) =>
  state.notices.menuError;

export const selectNoticeSubmitLoading = (state: RootState) =>
  state.notices.submitLoading;

export const selectNoticeSubmitError = (state: RootState) =>
  state.notices.submitError;

export const selectNoticeCategories = (state: RootState) =>
  state.notices.categories;

export const selectNoticeAudienceOptions = (state: RootState) =>
  state.notices.audienceOptions;

export const selectNoticePublishOptions = (state: RootState) =>
  state.notices.publishOptions;

export const selectNoticesList = (state: RootState) => state.notices.notices;

export const selectNoticesLoading = (state: RootState) =>
  state.notices.noticesLoading;

export const selectNoticesRefreshing = (state: RootState) =>
  state.notices.noticesRefreshing;

export const selectNoticesLoadingMore = (state: RootState) =>
  state.notices.noticesLoadingMore;

export const selectNoticesError = (state: RootState) =>
  state.notices.noticesError;

export const selectNoticesPagination = (state: RootState) =>
  state.notices.noticesPagination;

export const selectNoticesCounts = (state: RootState) =>
  state.notices.noticesCounts;

export const selectNoticeDetailLoading = (state: RootState) =>
  state.notices.detailLoading;

export const selectNoticeDetailError = (state: RootState) =>
  state.notices.detailError;

export const selectSelectedNotice = (state: RootState) =>
  state.notices.selectedNotice;
