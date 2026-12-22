export type DailyHelpStatus = 'pending' | 'approved' | 'rejected' | 'suspended';

export interface DailyHelpItemData {
  id: string;
  assignmentId?: number;
  helperId?: number;
  societyId?: number;
  societyName?: string;
  flatId?: number;
  residentMemberId?: number;
  applicationCode: string;
  name: string;
  role: string;
  flats: string;
  mobile: string;
  submittedBy: string;
  submittedDate: string;
  status: DailyHelpStatus;
  documentName: string;
  documentType: string;
  profileImage?: string;
  workingDays?: string[];
  arrivalTime?: string | null;
}
