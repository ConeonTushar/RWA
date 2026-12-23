import { ROOT_URL } from '../../../services/httpServices';

export const APPROVALS_API_URLS = {
  RESIDENTS_LIST: 'approvals/residents',
  RESIDENT_DETAIL: (id: number | string) => `approvals/residents/${id}`,
  REASONS: (type: 'info_requested' | 'rejected') =>
    `approvals/reasons?type=${type}`,
  RESIDENT_ACTION: (id: number | string) => `approvals/residents/${id}/action`,
  BUSINESSES_LIST: 'businesses',
  BUSINESS_DETAIL: (id: number | string) => `businesses/${id}`,
  UPDATE_BUSINESS: (id: number | string) => `businesses/${id}`,
  MERCHANT_REQUESTS: (societyId: number | string) =>
    `${ROOT_URL}/api/merchant/societies/${societyId}/requests`,
  MERCHANT_DETAIL: (id: number | string) => `merchant/${id}`,
  MERCHANT_REQUEST_ACTION: (requestId: number | string) =>
    `${ROOT_URL}/api/merchant/requests/${requestId}`,
};
