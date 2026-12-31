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
  businesses?: number;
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
  requestId?: number | string;
  merchantId: number | string;
  merchantCode?: string | null;
  societyId?: number | string;
  fullName: string;
  shopName?: string | null;
  phoneNumber?: string | null;
  profileImage?: string | null;
  businessType?: string | null;
  serviceType?: string | null;
  businessAddress?: string | null;
  subtitle?: string | null;
  requestNote?: string | null;
  status?: string | null;
  waitingDays?: number | null;
  waitingLabel?: string | null;
  submittedAt?: string | null;
  submittedLabel?: string | null;
}

export interface VendorDocumentItem {
  id: number | string;
  merchant_id?: number | string;
  document_type?: string | null;
  file_url?: string | null;
  verification_status?: string | null;
  rejection_reason?: string | null;
  uploaded_at?: string | null;
  updated_at?: string | null;
}

export interface VendorBusinessDetails {
  shop_name?: string | null;
  business_mobile?: string | null;
  business_address?: string | null;
  business_email?: string | null;
  gst_number?: string | null;
  registration_number?: string | null;
  is_skipped?: boolean;
}

export interface VendorRequestDetail {
  id?: number | string;
  merchantId?: number | string;
  merchant_id?: number | string;
  merchantCode?: string | null;
  merchant_code?: string | null;
  fullName?: string | null;
  full_name?: string | null;
  ownerName?: string | null;
  owner_name?: string | null;
  shopName?: string | null;
  shop_name?: string | null;
  businessName?: string | null;
  business_name?: string | null;
  mobile?: string | null;
  alternate_mobile?: string | null;
  email?: string | null;
  businessMobile?: string | null;
  business_mobile?: string | null;
  businessAddress?: string | null;
  business_address?: string | null;
  businessType?: string | null;
  business_type?: string | null;
  serviceType?: string | null;
  service_type?: string | null;
  registration_step?: string | null;
  verification_status?: string | null;
  is_active?: boolean;
  business_details?: VendorBusinessDetails | null;
  documents?: VendorDocumentItem[];
  categories?: string | string[] | null;
  yearsInBusiness?: number | string | null;
  years_in_business?: number | string | null;
  profilePhotoUrl?: string | null;
  profile_photo_url?: string | null;
  profileImage?: string | null;
  rating?: number | string | null;
  averageRating?: number | string | null;
  average_rating?: number | string | null;
  status?: string | null;
  society_status?: string | null;
  society_id?: number | string | null;
  request_id?: number | string | null;
  rejection_reason?: string | null;
  requested_at?: string | null;
  reviewed_at?: string | null;
  reviewed_by?: number | string | null;
  login_pin?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
}

export interface VendorRequestsPagination extends ApprovalsPagination {
  hasNextPage?: boolean;
  hasPrevPage?: boolean;
}

export interface VendorRequestActionPayload {
  requestId: number | string;
  action: 'approve' | 'reject';
  reviewedBy: number | string;
  rejectionReason?: string;
}

export interface FetchVendorRequestsParams {
  societyId: number | string;
  page?: number;
  limit?: number;
  status?: string;
  serviceType?: string;
  search?: string;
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
  approvalBusinesses: LocalBusinessItem[];
  pagination: ApprovalsPagination | null;
  listLoading: boolean;
  listError: string | null;

  vendorRequests: VendorApprovalListItem[];
  vendorRequestsPagination: VendorRequestsPagination | null;
  vendorRequestsLoading: boolean;
  vendorRequestsError: string | null;

  selectedDetail: ResidentApprovalDetail | null;
  detailLoading: boolean;
  detailError: string | null;

  selectedVendorDetail: VendorRequestDetail | null;
  vendorDetailLoading: boolean;
  vendorDetailError: string | null;

  vendorActionLoading: boolean;
  vendorActionError: string | null;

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
