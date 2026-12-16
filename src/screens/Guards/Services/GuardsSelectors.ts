import { RootState } from '../../../stores/Store';

export const selectGuards = (state: RootState) => state.guards.guards;
export const selectTotalGuards = (state: RootState) => state.guards.totalGuards;
export const selectGuardsLoading = (state: RootState) =>
  state.guards.guardsLoading;
export const selectGuardsError = (state: RootState) => state.guards.guardsError;

export const selectSocietyGates = (state: RootState) => state.guards.gates;
export const selectSocietyGatesLoading = (state: RootState) =>
  state.guards.gatesLoading;
export const selectSocietyGatesError = (state: RootState) =>
  state.guards.gatesError;
export const selectCreatingGuard = (state: RootState) =>
  state.guards.creatingGuard;
export const selectCreateGuardError = (state: RootState) =>
  state.guards.createGuardError;
export const selectCreatedGuard = (state: RootState) =>
  state.guards.createdGuard;
