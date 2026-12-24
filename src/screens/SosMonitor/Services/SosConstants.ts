import { SOS_BASE_URL } from '../../../services/httpServices';

export const SOS_API_URLS = {
  LIST_ALERTS: `${SOS_BASE_URL}/alerts`,
  ALERT_DETAIL: (sosId: number | string) => `${SOS_BASE_URL}/alerts/${sosId}`,
  ACKNOWLEDGE_ALERT: (sosId: number | string) =>
    `${SOS_BASE_URL}/alerts/${sosId}/acknowledge`,
  UPDATE_STATUS: (sosId: number | string) =>
    `${SOS_BASE_URL}/alerts/${sosId}/status`,
  CONTACTS: `${SOS_BASE_URL}/contacts`,
};
