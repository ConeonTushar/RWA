export const APPROVALS_API_URLS = {
  APPROVALS: 'approvals',
  APPROVAL_DETAIL: (id: number | string) => `approvals/${id}`,
  PERMISSION_DETAIL: (id: number | string) => `approvals/permissions/${id}`,
  VENDOR_DETAIL: (id: number | string) => `approvals/vendors/${id}`,
  UPDATE_APPROVAL_STATUS: (id: number | string) => `approvals/${id}`,
};
