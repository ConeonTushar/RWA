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

export interface ResidentsState {
  users: ResidentApiUser[];
  pagination: ResidentsPagination | null;
  loading: boolean;
  error: string | null;
}
