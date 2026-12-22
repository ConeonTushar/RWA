export interface ApprovalsSummaryItem {
  id: 'pending_approvals' | 'overdue' | string;
  title: string;
  count: number;
  formattedCount: string;
}

export interface ApprovalsTabsCount {
  all: number;
  residents: number;
  vendors?: number;
  permissions?: number;
}

export interface ResidentApprovalListItem {
  id: number | string;
  societyId?: number | string;
  fullName: string;
  phoneNumber?: string | null;
  profileImage?: string | null;
  flatNumber?: string | null;
  towerName?: string | null;
  requestedRole?: string | null;
  subtitle?: string | null;
  vehicleNumber?: string | null;
  status?: string | null;
  waitingDays?: number | null;
  waitingLabel?: string | null;
  submittedAt?: string | null;
  submittedLabel?: string | null;
}

export interface VendorApprovalListItem {
  merchantId: number | string;
  merchantCode?: string | null;
  societyId?: number | string;
  fullName: string;
  shopName?: string | null;
  phoneNumber?: string | null;
  profileImage?: string | null;
  businessType?: string | null;
  serviceType?: string | null;
  subtitle?: string | null;
  requestNote?: string | null;
  status?: string | null;
  waitingDays?: number | null;
  waitingLabel?: string | null;
  submittedAt?: string | null;
  submittedLabel?: string | null;
}

export interface ApprovalsPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ResidentApprovalDetail {
  id: number | string;
  societyId?: number | string;
  residentUserId?: number | string;
  flatMappingId?: number | string;
  fullName?: string;
  full_name?: string;
  phoneNumber?: string;
  phone_number?: string;
  phone?: string;
  profileImage?: string | null;
  profile_image?: string | null;
  requestedRole?: string;
  requested_role?: string;
  flatNumber?: string;
  flat_number?: string;
  towerName?: string | null;
  tower_name?: string | null;
  currentOwnerName?: string;
  current_owner_name?: string;
  currentTenantsCount?: number | string;
  current_tenants_count?: number | string;
  ownerApprovalStatus?: string;
  owner_approval_status?: string;
  ownerApprovalLabel?: string;
  ownerApprovalDescription?: string;
  idProofUrl?: string | null;
  id_proof_url?: string | null;
  rentAgreementUrl?: string | null;
  rent_agreement_url?: string | null;
  ownershipProofUrl?: string | null;
  ownership_proof_url?: string | null;
  status?: string;
  submittedAt?: string;
  submittedLabel?: string;
}

export interface ApprovalReasonOption {
  id: string | number;
  name: string;
  label?: string;
  value?: string;
  code?: string;
}

export interface FetchResidentApprovalsParams {
  societyId?: number | string;
  page?: number;
  limit?: number;
  status?: string;
  search?: string;
}

export interface ResidentApprovalActionPayload {
  id: number | string;
  action: 'approve' | 'reject' | 'info_requested';
  reason?: string | number;
  message?: string;
}

export type BusinessStatus = 'pending' | 'approved' | 'rejected' | 'all';

export interface LocalBusinessItem {
  id: number | string;
  societyId?: number | string;
  userId?: number | string;
  businessName: string;
  category?: string | null;
  subcategory?: string | null;
  description?: string | null;
  logoUrl?: string | null;
  coverImageUrl?: string | null;
  ownerName?: string | null;
  mobileNumber?: string | null;
  whatsappNumber?: string | null;
  businessType?: string | null;
  towerFlat?: string | null;
  timings?: any[];
  rating?: number;
  reviewsCount?: number;
  profileViews?: number;
  enquiriesCount?: number;
  isVerified?: boolean;
  status?: string | null;
  createdAt?: string | null;
  items?: any[];
}

export interface FetchBusinessesParams {
  status?: BusinessStatus;
  search?: string;
  societyId?: number | string;
}

export interface FetchBusinessByIdParams {
  id: number | string;
  societyId?: number | string;
}

export interface UpdateBusinessPayload {
  id: number | string;
  status?: 'pending' | 'approved' | 'rejected';
  isVerified?: boolean;
  societyId?: number | string;
}

export interface ApprovalsState {
  summary: ApprovalsSummaryItem[];
  tabs: ApprovalsTabsCount | null;

  residents: ResidentApprovalListItem[];
  vendors: VendorApprovalListItem[];
  pagination: ApprovalsPagination | null;
  listLoading: boolean;
  listError: string | null;

  selectedDetail: ResidentApprovalDetail | null;
  detailLoading: boolean;
  detailError: string | null;

  reasonsByType: {
    info_requested: ApprovalReasonOption[];
    rejected: ApprovalReasonOption[];
  };
  reasonsLoading: boolean;
  reasonsError: string | null;

  actionLoading: boolean;
  actionError: string | null;

  businesses: LocalBusinessItem[];
  businessesLoading: boolean;
  businessesError: string | null;

  selectedBusiness: LocalBusinessItem | null;
  businessDetailLoading: boolean;
  businessDetailError: string | null;

  businessActionLoading: boolean;
  businessActionError: string | null;
}
