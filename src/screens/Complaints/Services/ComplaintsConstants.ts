export const COMPLAINTS_API_URLS = {
  LIST: 'complaints',
  SUMMARY: (id: string | number) => `complaints/summary/${id}`,
  REPORT_SUMMARY: 'reports/complaints/summary',
  ASSIGNEE_OPTIONS: 'complaint-assignto',
  ASSIGN: (id: string | number) => `complaints/${id}/assign`,
  UPDATE: (id: string | number) => `complaints/${id}/update`,
  CLOSE: (id: string | number) => `complaints/${id}/close`,
  ADD_NOTES: 'complaint/add-notes',
};
