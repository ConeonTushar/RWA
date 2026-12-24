import { RootState } from '../../../stores/Store';

export const selectResidentBanners = (state: RootState) =>
  state.promotionBanner.banners;

export const selectResidentBannersLoading = (state: RootState) =>
  state.promotionBanner.bannersLoading;

export const selectSelectedResidentBanner = (state: RootState) =>
  state.promotionBanner.selectedBanner;

export const selectResidentBannerDetailLoading = (state: RootState) =>
  state.promotionBanner.bannerDetailLoading;

export const selectCreatingResidentBanner = (state: RootState) =>
  state.promotionBanner.creatingBanner;

export const selectUpdatingResidentBanner = (state: RootState) =>
  state.promotionBanner.updatingBanner;

export const selectDeletingResidentBannerId = (state: RootState) =>
  state.promotionBanner.deletingBannerId;
