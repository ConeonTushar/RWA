export type GuardDutyFilter = 'all' | 'on_duty' | 'off_duty';

export type GuardShift = 'Morning' | 'Evening' | 'Night';

export interface GuardItemData {
  id: string;
  guardCode: string;
  name: string;
  gate: string;
  shift: GuardShift;
  isOnDuty: boolean;
  profileImage?: string | null;
  mobile: string;
  submittedDate: string;
  workingDays: string[];
  pin?: string;
  documentName?: string;
  documentType?: string;
}
