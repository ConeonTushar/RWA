export type IncidentStatus = 'open' | 'closed';

export type IncidentFilter = 'all' | 'open' | 'closed';

export interface IncidentItemData {
  id: string;
  title: string;
  guardName: string;
  gate: string;
  timestamp: string;
  detailTimestamp: string;
  description: string;
  guardNotes: string;
  status: IncidentStatus;
  incidentImages?: string[];
  dutyStatus?: string;
  reportedAt?: string;
  closedAt?: string | null;
  outcome?: string;
  closeNote?: string;
}
