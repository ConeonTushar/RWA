export interface ApprovalApiRequest {
  id: number;
  societyId: number;
  sourceModule: string;
  sourceRecordId: number;
  title: string;
  status: string;
  rejectionReason: string | null;
  message: string;
  assignedTo: number | null;
  dueAt: string | null;
  createdBy: number;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
  updatedBy: number | null;
}

export interface ApprovalsCounts {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  infoRequested: number;
}

export interface ApprovalsPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApprovalsResponseData {
  requests: ApprovalApiRequest[];
  counts: ApprovalsCounts;
  pagination: ApprovalsPagination;
}

export interface ApplicantInformation {
  fullName: string;
  phoneNumber: string;
  requestedRole: string;
  flatNumber: string;
}

export interface FlatInformation {
  flatNumber: string;
  flatStatus: string;
  currentOwner: string;
  currentTenants: number;
}

export interface OwnerApprovalInfo {
  status: string;
  statusLabel: string;
  message: string;
}

export interface SubmittedDocumentItem {
  documentType: string;
  documentName: string;
  documentImage: string;
}

export interface ApprovalDetailData {
  id: number;
  title: string;
  status: string;
  applicantInformation?: ApplicantInformation;
  flatInformation?: FlatInformation;
  ownerApproval?: OwnerApprovalInfo;
  submittedDocuments?: SubmittedDocumentItem[];
  createdAt?: string;
  dueAt?: string;
}

export interface PermissionRequestDetails {
  requestType: string;
  flatNumber: string;
  startDate: string;
  endDate: string;
}

export interface PermissionFeeAndDeposit {
  deposit: number;
  paymentStatus: string;
}

export interface PermissionApprovalProgressItem {
  role: string;
  status: string;
  statusLabel: string;
  date: string;
  time: string;
  profileImage?: string;
}

export interface PermissionDetailData {
  id: number;
  title: string;
  status: string;
  requestDetails?: PermissionRequestDetails;
  requestDescription?: string;
  feeAndDeposit?: PermissionFeeAndDeposit;
  approvalProgress?: PermissionApprovalProgressItem[];
  comment?: string;
  createdAt?: string;
  dueAt?: string;
}

export interface VendorInformation {
  vendorName: string;
  businessDescription: string;
  vendorType: string;
  vendorImage?: string;
}

export interface VendorBusinessDetails {
  businessName: string;
  owner: string;
  categories: string[];
  yearsInBusiness: number;
}

export interface VendorVerificationDocument {
  documentType: string;
  documentName: string;
  documentImage?: string;
  status: string;
  statusLabel: string;
}

export interface VendorRequestedTower {
  towerId: number;
  towerName: string;
  isSelected: boolean;
}

export interface VendorRatingInfo {
  rating: number;
  totalRating: number;
  description: string;
}

export interface VendorDetailData {
  id: number;
  title: string;
  status: string;
  vendorInformation?: VendorInformation;
  businessDetails?: VendorBusinessDetails;
  verificationDocuments?: VendorVerificationDocument[];
  requestedTowers?: VendorRequestedTower[];
  vendorRating?: VendorRatingInfo;
  createdAt?: string;
  dueAt?: string;
}

export interface UpdateApprovalStatusPayload {
  id: number | string;
  status: string;
  region?: string;
  reason?: string;
  rejectionReason?: string;
  message?: string;
}

export interface ApprovalsState {
  loading: boolean;
  error: string | null;
  requests: ApprovalApiRequest[];
  counts: ApprovalsCounts | null;
  pagination: ApprovalsPagination | null;
  detailLoading: boolean;
  detailError: string | null;
  selectedApprovalDetail: ApprovalDetailData | null;
  selectedPermissionDetail: PermissionDetailData | null;
  selectedVendorDetail: VendorDetailData | null;
  updatingStatus: boolean;
}
