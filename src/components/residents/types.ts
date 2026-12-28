export type ResidentCategory = 'owners' | 'tenants' | 'pending' | 'blocked';

export type ResidentStatus = 'Active' | 'Pending' | 'Blocked';

export interface ResidentItemData {
  id: string;
  flatId?: string;
  societyId?: string;
  name: string;
  flatNumber: string;
  tower: string;
  roleLabel: string;
  phone: string;
  category: ResidentCategory;
  status: ResidentStatus;
  profileImage?: string;
}

export interface ResidentMemberData {
  id: string;
  name: string;
  subtitle: string;
  phone?: string;
  profileImage?: string;
}

export interface ResidentVehicleData {
  id: string;
  registrationNumber: string;
  vehicleType: string;
}

export interface ResidentDocumentData {
  id: string;
  title: string;
  subtitle: string;
  url?: string;
}

export interface FlatResidentDetailData {
  flatNumber: string;
  societySubtitle: string;
  residentsCount: number;
  vehiclesCount: number;
  visitorsTodayCount: number;
  owners: ResidentMemberData[];
  tenants: ResidentMemberData[];
  familyMembers: ResidentMemberData[];
  vehicles: ResidentVehicleData[];
  dailyHelp: ResidentMemberData[];
  outstandingDues: string;
  openTickets: string;
  todaysVisitors: string;
  documents: ResidentDocumentData[];
  primaryPhone: string;
}
