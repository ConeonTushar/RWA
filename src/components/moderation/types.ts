export type ModerationStatus = 'pending' | 'reviewed';

export type ModerationFilter = 'pending' | 'reviewed' | 'all';

export interface ModerationItemData {
  id: string;
  title: string;
  subtitle: string;
  residentLabel: string;
  flatLabel: string;
  timestamp: string;
  postedAtLabel: string;
  status: ModerationStatus;
  reviewNotes?: string;
}
