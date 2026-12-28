export interface ResidentApiUser {
  id: number | string;
  phone: string;
  name: string;
  email?: string | null;
  profilePhotoUrl?: string | null;
  residentRole?: string | null;
  city?: string | null;
  societyId?: number | string;
  societyName?: string | null;
  towerId?: number | string | null;
  towerName?: string | null;
  flatId?: number | string | null;
  flatNumber?: string | null;
  verificationStatus?: string | null;
  isRegistered?: boolean;
  profileCompletionPercentage?: number;
  createdAt?: string;
}

export interface ResidentsPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ResidentsListResponse {
  success?: boolean;
  status?: boolean;
  message?: string;
  data?: {
    users?: ResidentApiUser[];
    pagination?: ResidentsPagination;
  };
}

export interface FetchResidentUsersParams {
  societyId: number | string;
  page?: number;
  limit?: number;
}

export interface FetchResidentFlatDetailParams {
  flatId: number | string;
  societyId: number | string;
}

export interface ResidentDetailMemberApi {
  id?: number | string;
  name?: string;
  fullName?: string;
  role?: string;
  residentRole?: string;
  status?: string;
  verificationStatus?: string;
  phone?: string;
  email?: string | null;
  vehicleNumber?: string | null;
  profilePhotoUrl?: string | null;
  profileImage?: string | null;
}

export interface ResidentDetailVehicleApi {
  id?: number | string;
  registrationNumber?: string;
  vehicleNumber?: string;
  vehicleType?: string;
  type?: string;
}

export interface ResidentDetailDocumentApi {
  id?: number | string;
  title?: string;
  name?: string;
  subtitle?: string;
  type?: string;
  documentType?: string;
  url?: string;
  file_url?: string;
  fileUrl?: string;
  imageUrl?: string;
  documentUrl?: string;
}

export interface ResidentDetailFlatApi {
  flatId?: number | string;
  flatNumber?: string;
  towerName?: string;
  societyId?: number | string;
  societyName?: string;
}

export interface ResidentDetailSummaryApi {
  residentsCount?: number;
  vehiclesCount?: number;
  visitorsTodayCount?: number;
}

export interface ResidentDetailApiData extends Partial<ResidentApiUser> {
  flat?: ResidentDetailFlatApi;
  summary?: ResidentDetailSummaryApi;
  residentsCount?: number;
  vehiclesCount?: number;
  visitorsTodayCount?: number;
  owners?: ResidentDetailMemberApi[];
  tenants?: ResidentDetailMemberApi[];
  familyMembers?: ResidentDetailMemberApi[];
  vehicles?: ResidentDetailVehicleApi[];
  dailyHelp?: ResidentDetailMemberApi[];
  documents?: ResidentDetailDocumentApi[];
  financialOverview?: {
    outstandingDues?: number | string | null;
    currency?: string;
  };
  openComplaints?: {
    openTickets?: number | string | null;
  };
  visitorCount?: {
    todaysVisitors?: number | string | null;
  };
  outstandingDues?: number | string | null;
  openTickets?: number | string | null;
  todaysVisitors?: number | string | null;
  primaryContact?: string | null;
}

export interface ResidentDetailResponse {
  success?: boolean;
  status?: boolean;
  statusCode?: number;
  message?: string;
  data?: ResidentDetailApiData;
}

export interface ResidentsState {
  users: ResidentApiUser[];
  pagination: ResidentsPagination | null;
  loading: boolean;
  error: string | null;
  selectedResident: ResidentDetailApiData | null;
  detailLoading: boolean;
  detailError: string | null;
}
