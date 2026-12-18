import { Linking, Alert } from 'react-native';
import { COLORS } from '../../../utils/font';
import { SosAlertItem, SosContactItem } from './SosTypes';

export const getAlertFlatNumber = (alert: SosAlertItem): string =>
  alert.emergency_details?.flat_number ||
  alert.flat_number ||
  alert.flatNumber ||
  '—';

export const getAlertTower = (alert: SosAlertItem): string =>
  alert.emergency_details?.tower_name ||
  alert.tower ||
  alert.tower_name ||
  alert.towerName ||
  alert.wing ||
  '—';

export const getAlertResidentName = (alert: SosAlertItem): string =>
  alert.emergency_details?.resident_name ||
  alert.resident_name ||
  alert.residentName ||
  'Resident';

export const getAlertResidentPhone = (alert: SosAlertItem): string =>
  alert.emergency_details?.resident_mobile ||
  alert.resident_mobile ||
  alert.resident_phone ||
  alert.residentPhone ||
  alert.phone ||
  alert.mobile ||
  '';

export const getAlertSocietyName = (alert: SosAlertItem): string =>
  alert.emergency_details?.society_name || '';

export const getAlertEmergencyType = (alert: SosAlertItem): string =>
  alert.emergency_details?.emergency_type ||
  alert.emergency_type ||
  alert.alert_type ||
  alert.alertType ||
  '';

export const getAlertDescription = (alert: SosAlertItem): string =>
  alert.emergency_details?.description ||
  alert.description ||
  alert.message ||
  '';

export const getAlertRawTime = (alert: SosAlertItem): string | undefined =>
  alert.emergency_details?.alert_time ||
  alert.banner?.alert_time ||
  alert.created_at ||
  alert.createdAt;

export const getAlertStatus = (alert: SosAlertItem): string =>
  (
    alert.alert_status ||
    alert.banner?.status ||
    alert.alertStatus ||
    alert.status ||
    'active'
  ).toLowerCase();

export const getAlertAckStatus = (alert: SosAlertItem): string => {
  const direct =
    alert.guard_response?.status ||
    alert.ack_status ||
    alert.ackStatus ||
    alert.guard_response_status ||
    '';
  if (direct) return direct.toLowerCase();
  const responses = alert.responses || alert.acknowledgements || [];
  if (responses.length > 0) {
    const latest = responses[responses.length - 1];
    return (latest.ack_status || latest.ackStatus || '').toLowerCase();
  }
  return '';
};

export const getAlertGuardResponseLabel = (alert: SosAlertItem): string =>
  alert.guard_response?.label || formatAckStatusLabel(getAlertAckStatus(alert));

export const getAlertResponseNote = (alert: SosAlertItem): string => {
  const direct =
    alert.guard_response?.response_note ||
    alert.guard_response?.message ||
    alert.response_note ||
    alert.responseNote ||
    alert.guard_response_message ||
    '';
  if (direct) return direct;
  const responses = alert.responses || alert.acknowledgements || [];
  if (responses.length > 0) {
    const latest = responses[responses.length - 1];
    return latest.response_note || latest.responseNote || '';
  }
  return '';
};

export const formatSosTime = (dateStr?: string): string => {
  if (!dateStr) return '—';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

export const formatSosDateTime = (dateStr?: string): string => {
  if (!dateStr) return '—';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return `${date.toLocaleDateString([], {
    day: '2-digit',
    month: 'short',
  })}, ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
};

export const formatAlertStatusLabel = (status: string): string => {
  switch (status.toLowerCase()) {
    case 'active':
      return 'Emergency active';
    case 'resolved':
      return 'Resolved';
    case 'cancelled':
      return 'Cancelled';
    case 'false_alarm':
      return 'False alarm';
    default:
      return status.replace(/_/g, ' ');
  }
};

export const formatAckStatusLabel = (ackStatus: string): string => {
  switch (ackStatus.toLowerCase()) {
    case 'acknowledged':
      return 'Acknowledged';
    case 'on_the_way':
      return 'On the way';
    case 'arrived':
      return 'Arrived';
    case 'declined':
      return 'Declined';
    case 'pending':
      return 'Pending';
    case 'awaiting_response':
      return 'Awaiting response';
    default:
      return ackStatus ? ackStatus.replace(/_/g, ' ') : 'Awaiting response';
  }
};

export const getAlertStatusColors = (status: string) => {
  switch (status.toLowerCase()) {
    case 'active':
      return {
        bg: COLORS.badgeUrgentBg,
        text: COLORS.sosRed,
        cardBg: COLORS.sosRed,
      };
    case 'resolved':
      return {
        bg: COLORS.badgeGreenBg,
        text: COLORS.badgeGreenText,
        cardBg: COLORS.greenPrimary,
      };
    case 'cancelled':
    case 'false_alarm':
    default:
      return {
        bg: COLORS.badgeWarningBg,
        text: COLORS.badgeWarningText,
        cardBg: COLORS.darkBtn,
      };
  }
};

export const getAckBadgeColors = (ackStatus: string) => {
  switch (ackStatus.toLowerCase()) {
    case 'arrived':
    case 'acknowledged':
      return { bg: COLORS.badgeGreenBg, text: COLORS.badgeGreenText };
    case 'on_the_way':
      return { bg: COLORS.approvalAmberBg, text: COLORS.approvalAmberText };
    case 'declined':
      return { bg: COLORS.badgeUrgentBg, text: COLORS.badgeUrgentText };
    default:
      return { bg: COLORS.badgeWarningBg, text: COLORS.badgeWarningText };
  }
};

export const getContactName = (contact: SosContactItem): string =>
  contact.contact_name ||
  contact.name ||
  contact.full_name ||
  contact.fullName ||
  'Emergency Contact';

export const getContactPhone = (contact: SosContactItem): string =>
  contact.contact_mobile ||
  contact.phone ||
  contact.mobile ||
  contact.contact_number ||
  contact.contactNumber ||
  '';

export const getContactSubtitle = (contact: SosContactItem): string =>
  contact.relation ||
  contact.relationship ||
  contact.role ||
  contact.type ||
  'Emergency Contact';

export const dialPhoneNumber = (phone?: string) => {
  const cleaned = (phone || '').replace(/[^\d+]/g, '');
  if (!cleaned) {
    Alert.alert('Unavailable', 'No phone number available for this contact.');
    return;
  }
  Linking.openURL(`tel:${cleaned}`).catch(() => {
    Alert.alert('Unable to call', `Could not open dialer for ${cleaned}`);
  });
};
