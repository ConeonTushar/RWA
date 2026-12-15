export const POLLS_API_URLS = {
  LIST: 'polls',
  CREATE: 'polls',
  RESULTS: (id: number | string) => `polls/${id}/results`,
  AUDIENCE_OPTIONS: 'audience-options',
};
