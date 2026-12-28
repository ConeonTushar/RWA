import { RootState } from '../../../stores/Store';

export const selectHomeDashboardLoading = (state: RootState) =>
  state.homeScreen.loading;

export const selectHomeDashboardError = (state: RootState) =>
  state.homeScreen.error;

export const selectHomeDashboard = (state: RootState) =>
  state.homeScreen.dashboard;

export const selectDashboardTheme = (state: RootState) =>
  state.homeScreen.dashboard?.theme ?? null;

export const selectDashboardHeader = (state: RootState) =>
  state.homeScreen.dashboard?.header ?? null;

export const selectDashboardEmergency = (state: RootState) =>
  state.homeScreen.dashboard?.emergencySection ?? null;

export const selectDashboardStatistics = (state: RootState) =>
  state.homeScreen.dashboard?.statistics ?? [];

export const selectDashboardSocietyOverview = (state: RootState) =>
  state.homeScreen.dashboard?.societyOverview ?? null;

export const selectDashboardQuickActions = (state: RootState) =>
  state.homeScreen.dashboard?.quickActions ?? [];

export const selectDashboardBottomNavigation = (state: RootState) =>
  state.homeScreen.dashboard?.bottomNavigation ?? [];

export const selectRecentActivity = (state: RootState) =>
  state.homeScreen.recentActivity;

export const selectRecentActivityLoading = (state: RootState) =>
  state.homeScreen.recentActivityLoading;

export const selectRecentActivityError = (state: RootState) =>
  state.homeScreen.recentActivityError;
