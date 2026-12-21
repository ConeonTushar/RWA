export const EVENTS_API_URLS = {
  LIST: 'events',
  CREATE: 'events',
  DETAIL: (id: number | string) => `events/${id}`,
  UPDATE: (id: number | string) => `events/${id}`,
  REGISTER: (id: number | string) => `events/${id}/register`,
  CANCEL_REGISTER: (id: number | string) => `events/${id}/register`,
};
