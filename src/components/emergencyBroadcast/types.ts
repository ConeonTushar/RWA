export interface BroadcastOptionItem {
  key: string;
  label: string;
}

export type BroadcastType =
  | 'Water cut'
  | 'Power cut'
  | 'Fire'
  | 'Security alert'
  | 'Lift'
  | 'Other';

export type BroadcastRecipient =
  | 'All residents'
  | 'Owners only'
  | 'Tenants only'
  | 'Security & Guards';
