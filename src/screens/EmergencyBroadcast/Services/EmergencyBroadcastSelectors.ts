import { RootState } from '../../../stores/Store';

export const selectBroadcastOptionsLoading = (state: RootState) =>
  state.emergencyBroadcast.optionsLoading;

export const selectBroadcastOptionsError = (state: RootState) =>
  state.emergencyBroadcast.optionsError;

export const selectBroadcastSendLoading = (state: RootState) =>
  state.emergencyBroadcast.sendLoading;

export const selectBroadcastSendError = (state: RootState) =>
  state.emergencyBroadcast.sendError;

export const selectBroadcastTypes = (state: RootState) =>
  state.emergencyBroadcast.broadcastTypes;

export const selectBroadcastRecipients = (state: RootState) =>
  state.emergencyBroadcast.recipients;

export const selectBroadcastList = (state: RootState) =>
  state.emergencyBroadcast.broadcasts;

export const selectBroadcastListLoading = (state: RootState) =>
  state.emergencyBroadcast.listLoading;

export const selectBroadcastListError = (state: RootState) =>
  state.emergencyBroadcast.listError;
