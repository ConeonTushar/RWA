export type DailyHelpApiStatus =
  | 'pending'
  | 'approved'
  | 'rejected'
  | 'paused'
  | 'removed';

export type DailyHelpWorkType =
  | 'maid'
  | 'cook'
  | 'driver'
  | 'nanny'
  | 'gardener'
  | 'plumber'
  | 'electrician'
  | 'car_cleaner'
  | 'milk_delivery'
  | 'newspaper'
  | 'other';

export interface DailyHelpWorkTypeOption {
  value: string;
  label: string;
}

export interface DailyHelpWorkTypesResponse {
  status: boolean;
  statusCode: number;
  message: string;
  data: {
    workTypes: DailyHelpWorkTypeOption[];
  };
}

export type DailyHelpStatusAction =
  | 'approve'
  | 'reject'
  | 'restrict'
  | 'resume'
  | 'remove';

export interface DailyHelpSummary {
  pending: number;
  approved: number;
  rejected: number;
  paused: number;
  removed: number;
}

export interface DailyHelpPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface DailyHelpApiItem {
  assignmentId: number;
  helperId: number;
  societyId: number;
  societyName: string;
  flatId: number;
  residentMemberId: number;
  helperName: string;
  mobile: string;
  profileImage: string | null;
  workType: DailyHelpWorkType | string;
  helperStatus: string;
  workingDays: string[];
  arrivalTime: string | null;
  allowedFrom: string | null;
  allowedUntil: string | null;
  entryRule: string;
  notifyOnEntry: number;
  notifyOnExit: number;
  assignmentStatus: DailyHelpApiStatus;
  createdAt: string;
  updatedAt: string;
}

export interface DailyHelpFlatItem {
  assignmentId: number;
  flatId: number;
  status: DailyHelpApiStatus | string;
}

export interface DailyHelpApprovalRecord {
  id: number;
  approvedBy: number;
  action: string;
  remarks: string | null;
  createdAt: string;
}

export interface DailyHelpDetailData extends DailyHelpApiItem {
  identityProofType: string | null;
  identityProof: string | null;
  flats: DailyHelpFlatItem[];
  approvals: DailyHelpApprovalRecord[];
  reviewCount: number;
  averageRating: number | null;
}

export interface DailyHelpPassData extends DailyHelpApiItem {
  passId: number;
  passNumber: string;
  qrToken: string | null;
  passStatus: string;
  validFrom: string;
  validUntil: string;
}

export interface DailyHelpListResponse {
  status: boolean;
  statusCode: number;
  message: string;
  data: {
    summary: DailyHelpSummary;
    helpers: DailyHelpApiItem[];
    pagination: DailyHelpPagination;
  };
}

export interface DailyHelpDetailResponse {
  status: boolean;
  statusCode: number;
  message: string;
  data: DailyHelpDetailData;
}

export interface DailyHelpPassResponse {
  status: boolean;
  statusCode: number;
  message: string;
  data: DailyHelpPassData;
}

export interface CheckExistingDailyHelperPayload {
  mobile: string;
  flatId?: number;
}

export interface ExistingHelperMaster {
  helperId: number;
  helperName: string;
  mobile: string;
  profileImage: string | null;
  workType: string;
  helperStatus: string;
}

export interface CheckExistingDailyHelperResponse {
  status: boolean;
  statusCode: number;
  message: string;
  data: {
    exists: boolean;
    helper: ExistingHelperMaster | null;
    assignment: {
      assignmentId: number;
      status: DailyHelpApiStatus | string;
    } | null;
  };
}

export interface CreateDailyHelperPayload {
  helperId?: number;
  helperName?: string;
  mobile?: string;
  workType?: string;
  profileImage?: string | null;
  identityProofType?: string | null;
  identityProof?: string | null;
  flatId: number;
  residentMemberId: number;
  workingDays: string[];
  arrivalTime?: string | null;
  allowedFrom?: string | null;
  allowedUntil?: string | null;
  entryRule?: string;
  notifyOnEntry?: boolean;
  notifyOnExit?: boolean;
  validFrom?: string;
  validUntil?: string;
}

export interface FetchDailyHelpersParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: DailyHelpApiStatus;
  workType?: string;
}

export interface UpdateDailyHelperStatusPayload {
  assignmentId: number | string;
  action: DailyHelpStatusAction;
  remarks?: string;
}

export interface DailyHelpState {
  workTypes: DailyHelpWorkTypeOption[];
  workTypesLoading: boolean;

  helpers: DailyHelpApiItem[];
  summary: DailyHelpSummary;
  pagination: DailyHelpPagination | null;
  listLoading: boolean;
  listError: string | null;

  helperDetail: DailyHelpDetailData | null;
  detailLoading: boolean;
  detailError: string | null;

  passDetail: DailyHelpPassData | null;
  passLoading: boolean;
  passError: string | null;

  checkingExisting: boolean;
  creating: boolean;
  createError: string | null;

  updatingStatus: boolean;
  updateStatusError: string | null;
}
