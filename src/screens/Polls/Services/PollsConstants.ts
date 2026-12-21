export const POLLS_API_URLS = {
  LIST: 'polls',
  CREATE: 'polls',
  RESULTS: (id: number | string) => `polls/${id}/results`,
  UPDATE_STATUS: (id: number | string) => `polls/${id}/status`,
  AUDIENCE_OPTIONS: 'audience-options',
};
