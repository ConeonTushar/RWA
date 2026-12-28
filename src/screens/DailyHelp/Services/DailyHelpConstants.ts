import { RESIDENT_BASE_URL } from '../../../services/httpServices';

export const DAILY_HELP_API_URLS = {
  LIST: 'daily-help',
  APPLICATIONS: 'daily-help/applications',
  CREATE: 'daily-help',
  CHECK_EXISTING: 'daily-help/check-existing',
  WORK_TYPES: `${RESIDENT_BASE_URL}/daily-help/work-types`,
  DETAIL: (assignmentId: number | string) => `daily-help/${assignmentId}`,
  UPDATE_STATUS: (assignmentId: number | string) =>
    `daily-help/assignments/${assignmentId}/status`,
  PASS: (assignmentId: number | string) => `daily-help/${assignmentId}/pass`,
};
