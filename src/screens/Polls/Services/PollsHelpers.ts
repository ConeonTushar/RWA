import moment from 'moment';
import { COLORS } from '../../../utils/font';

export const POLL_BAR_PALETTE = [
  COLORS.badgeGreenText,
  COLORS.badgeUrgentText,
  COLORS.lightPrimary,
  COLORS.approvalAmberText,
];

const AUDIENCE_LABEL_MAP: Record<string, string> = {
  owners: 'Owners',
  owners_and_tenants: 'Owners and tenants',
  tenants: 'Tenants',
  all_residents: 'All residents',
};

export const formatPollAudience = (audience?: string): string => {
  if (!audience) {
    return '';
  }
  const normalized = audience.trim().toLowerCase();
  if (AUDIENCE_LABEL_MAP[normalized]) {
    return AUDIENCE_LABEL_MAP[normalized];
  }
  const spaced = audience.replace(/_/g, ' ').trim();
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
};

export const formatPollClosesLabel = (
  closingDate?: string,
  status?: string,
): string => {
  if (!closingDate) {
    return '';
  }
  const parsed = moment(closingDate);
  if (!parsed.isValid()) {
    return closingDate;
  }
  const formatted = parsed.format('DD MMM YYYY');
  return status === 'closed' ? `Closed ${formatted}` : `Closes ${formatted}`;
};
