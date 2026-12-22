import { IncidentStatus } from '../../../components/incidents/types';

export interface ApiIncidentItem {
  id: number;
  societyId: number;
  guardUserId: number;
  assignmentId: number;
  gateId: number;
  title: string;
  description: string;
  incidentImages: string[];
  guardNotes: string | null;
  dutyStatus: string;
  status: IncidentStatus;
  outcome: string | null;
  closingNote: string | null;
  reportedAt: string;
  closedAt: string | null;
  closedBy: number | null;
  createdAt: string;
  updatedAt: string;
  guardName?: string;
  gateName?: string;
}

export interface IncidentsPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface FetchIncidentsParams {
  page?: number;
  limit?: number;
  status?: 'open' | 'closed';
  search?: string;
}

export interface IncidentsListResponse {
  status: boolean;
  statusCode: number;
  message: string;
  data: {
    incidents: ApiIncidentItem[];
    pagination: IncidentsPagination;
  };
}

export interface IncidentDetailResponse {
  status: boolean;
  statusCode: number;
  message: string;
  data: ApiIncidentItem;
}

export interface CloseIncidentPayload {
  id: number | string;
  outcome: string;
  note: string;
}

export interface CloseIncidentResponse {
  status: boolean;
  statusCode: number;
  message: string;
  data: ApiIncidentItem;
}

export interface IncidentsState {
  incidents: ApiIncidentItem[];
  pagination: IncidentsPagination | null;
  incidentsLoading: boolean;
  incidentsError: string | null;
  incidentDetail: ApiIncidentItem | null;
  incidentDetailLoading: boolean;
  incidentDetailError: string | null;
  closingIncident: boolean;
  closeIncidentError: string | null;
}
