export const INCIDENTS_API_URLS = {
  LIST: 'incidents',
  DETAIL: (id: number | string) => `incidents/${id}`,
  CLOSE: (id: number | string) => `incidents/${id}`,
};
