export const NOTICES_API_URLS = {
  FILTERS: 'notices/filters',
  PUBLISH: 'notices/publish',
  SCHEDULE: 'notices/schedule',
  LIST: 'notices',
  DETAIL: (id: number | string) => `notices/${id}`,
};
