import { RootState } from '../../../stores/Store';
import { resolveOnboardingDestination } from './onboardingProgressHelper';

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

export const selectSocietyId = (state: RootState): number | string => {
  const progress = state.auth.onboardingProgress;
  if (progress) {
    const resolved = resolveOnboardingDestination(progress);
    if (resolved.societyId) {
      return resolved.societyId;
    }
  }
  const created = state.societyRegister.createdSociety;
  const details = state.societyRegister.societyDetails;
  return (
    created?.id ??
    created?.societyId ??
    created?.society?.id ??
    created?.data?.id ??
    details?.id ??
    10
  );
};
