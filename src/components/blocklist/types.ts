export interface BlocklistEntryData {
  id: string;
  name: string;
  mobile: string;
  reason: string;
  addedBy: string;
}

export interface HelperApplicationData {
  id: string;
  assignmentId?: number;
  applicationCode: string;
  name: string;
  submittedBy: string;
  mobile: string;
  role: string;
  flatsServed: string;
  submittedDate: string;
  status: 'pending' | 'approved' | 'rejected' | 'paused' | 'removed';
  documentName: string;
  documentType: string;
  profileImage?: string;
  societyName?: string;
  workingDays?: string[];
}
