export const COMPLAINTS_API_URLS = {
  LIST: 'complaints',
  SUMMARY: (id: string | number) => `complaints/summary/${id}`,
};
