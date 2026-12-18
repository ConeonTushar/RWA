export type SosAlertStatusFilter =
  | 'active'
  | 'resolved'
  | 'cancelled'
  | 'false_alarm'
  | 'all';

export type SosAckStatus =
  | 'acknowledged'
  | 'on_the_way'
  | 'arrived'
  | 'declined';

export type SosResolutionStatus = 'resolved' | 'cancelled' | 'false_alarm';

export interface SosResponseItem {
  id?: number | string;
  sos_id?: number | string;
  actor_id?: number | string;
  actor_name?: string;
  responder_name?: string;
  responderName?: string;
  recipient_role?: string;
  role?: string;
  ack_status?: string;
  ackStatus?: string;
  response_note?: string;
  responseNote?: string;
  responded_at?: string;
  created_at?: string;
  updated_at?: string;
}

export interface SosBanner {
  status?: string;
  heading?: string;
  title?: string;
  subtitle?: string;
  alert_time?: string;
}

export interface SosEmergencyDetails {
  flat_number?: string;
  resident_name?: string;
  resident_mobile?: string;
  tower_name?: string;
  society_name?: string;
  alert_time?: string;
  emergency_type?: string;
  description?: string;
  latitude?: number | null;
  longitude?: number | null;
}

export interface SosGuardResponse {
  status?: string;
  label?: string;
  message?: string;
  assigned_guard_id?: number | string | null;
  responded_by_type?: string | null;
  responded_by_id?: number | string | null;
  acknowledged_at?: string | null;
  arrived_at?: string | null;
  resolved_at?: string | null;
  response_note?: string | null;
}

export interface SosRecipientItem {
  id: number | string;
  sos_id?: number | string;
  recipient_role?: string;
  recipient_id?: number | string;
  recipient_name?: string;
  recipient_mobile?: string;
  relation?: string;
  delivery_status?: string;
  ack_status?: string;
  acknowledged_at?: string | null;
  response_note?: string | null;
}

export interface SosRecipients {
  guards?: SosRecipientItem[];
  rwa?: SosRecipientItem[];
  family_members?: SosRecipientItem[];
}

export interface SosTimelineItem {
  id: number | string;
  action_type?: string;
  actor_id?: number | string;
  actor_role?: string;
  actor_app?: string;
  old_status?: string | null;
  new_status?: string | null;
  remarks?: string | null;
  metadata?: Record<string, any> | null;
  created_at?: string;
}

export interface SosAlertItem {
  id: number | string;
  society_id?: number | string;
  societyId?: number | string;
  flat_mapping_id?: number | string;
  raised_by_member_id?: number | string;
  member_id?: number | string;
  memberId?: number | string;
  flat_id?: number | string;
  flat_number?: string;
  flatNumber?: string;
  tower?: string;
  tower_name?: string;
  towerName?: string;
  wing?: string;
  resident_name?: string;
  residentName?: string;
  resident_phone?: string;
  residentPhone?: string;
  resident_mobile?: string;
  phone?: string;
  mobile?: string;
  alert_status?: string;
  alertStatus?: string;
  status?: string;
  alert_type?: string;
  alertType?: string;
  emergency_type?: string;
  message?: string;
  description?: string;
  reason?: string;
  ack_status?: string;
  ackStatus?: string;
  response_note?: string;
  responseNote?: string;
  guard_response_status?: string;
  guard_response_message?: string;
  banner?: SosBanner;
  emergency_details?: SosEmergencyDetails;
  guard_response?: SosGuardResponse;
  recipients?: SosRecipients;
  timeline?: SosTimelineItem[];
  responses?: SosResponseItem[];
  acknowledgements?: SosResponseItem[];
  created_at?: string;
  createdAt?: string;
  updated_at?: string;
  updatedAt?: string;
}

export interface SosContactItem {
  id?: number | string;
  society_id?: number | string;
  member_id?: number | string;
  flat_mapping_id?: number | string;
  contact_member_id?: number | string | null;
  contact_name?: string;
  contact_mobile?: string;
  name?: string;
  full_name?: string;
  fullName?: string;
  phone?: string;
  mobile?: string;
  contact_number?: string;
  contactNumber?: string;
  relation?: string;
  relationship?: string;
  role?: string;
  type?: string;
  notify_via_push?: number | boolean;
  notify_via_sms?: number | boolean;
  is_active?: number | boolean;
  is_primary?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface SosPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface FetchSosAlertsParams {
  society_id: number | string;
  alert_status?: string;
  page?: number;
  limit?: number;
}

export interface FetchSosContactsParams {
  society_id: number | string;
  member_id?: number | string;
}

export interface AcknowledgeSosPayload {
  sosId: number | string;
  ack_status: SosAckStatus;
  response_note?: string;
  recipient_role?: string;
  actor_id?: number | string;
}

export interface UpdateSosStatusPayload {
  sosId: number | string;
  alert_status: SosResolutionStatus;
  reason?: string;
}

export interface SosState {
  alerts: SosAlertItem[];
  alertsLoading: boolean;
  alertsLoadingMore: boolean;
  alertsError: string | null;
  pagination: SosPagination;
  selectedAlert: SosAlertItem | null;
  detailLoading: boolean;
  detailError: string | null;
  acknowledging: boolean;
  acknowledgeError: string | null;
  updatingStatus: boolean;
  updateStatusError: string | null;
  contacts: SosContactItem[];
  contactsLoading: boolean;
  contactsError: string | null;
}
