import { RootState } from '../../../stores/Store';

export const selectAuthLoading = (state: RootState) => state.auth.loading;
export const selectAuthError = (state: RootState) => state.auth.error;
export const selectAuthToken = (state: RootState) => state.auth.token;
export const selectAuthMobile = (state: RootState) => state.auth.mobile;
export const selectOnboardingProgress = (state: RootState) =>
  state.auth.onboardingProgress;
export const selectRoles = (state: RootState) => state.auth.roles;
export const selectRolesLoading = (state: RootState) => state.auth.rolesLoading;
export const selectProfile = (state: RootState) => state.auth.profile;
export const selectProfileLoading = (state: RootState) =>
  state.auth.profileLoading;
