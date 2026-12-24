import { VisitorLogTab } from '../../../components/visitors';

export interface ApiVisitorGuard {
  id?: number | string;
  name?: string;
  fullName?: string;
}

export interface ApiVisitorFlat {
  id?: number | string;
  flatNumber?: string;
  number?: string;
  towerName?: string;
}

export interface ApiVisitorItem {
  id?: number | string;
  visitLogId?: number | string;
  visitorId?: number | string | null;
  name?: string;
  visitorName?: string;
  fullName?: string;
  mobileNumber?: string | null;
  flat?: string | ApiVisitorFlat;
  flatNumber?: string;
  flatNo?: string | null;
  unitNumber?: string;
  towerName?: string;
  tower?: string | null;
  visitorType?: string;
  type?: string;
  category?: string;
  purpose?: string | null;
  company?: string | null;
  numberOfVisitors?: number | null;
  vehicleType?: string | null;
  vehicleNumber?: string | null;
  guardName?: string;
  checkedInGuardName?: string | null;
  checkedOutGuardName?: string | null;
  guard?: ApiVisitorGuard | string;
  entryTime?: string | null;
  enteredAt?: string;
  checkInTime?: string;
  expectedTime?: string;
  expectedArrival?: string | null;
  visitDate?: string | null;
  createdAt?: string;
  exitTime?: string | null;
  exitedAt?: string;
  checkOutTime?: string;
  timeInside?: string;
  duration?: string;
  durationMinutes?: number | null;
  approvalStatus?: string | null;
  status?: string;
  logTab?: string;
  notes?: string | null;
  avatarUrl?: string;
  visitorPhoto?: string | null;
  photoUrl?: string;
  profilePhotoUrl?: string;
  image?: string;
}

export interface FetchVisitorsParams {
  societyId: number | string;
  status?: VisitorLogTab | string;
  page?: number;
  limit?: number;
}

export interface VisitorsPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface VisitorsListResponse {
  success?: boolean;
  status?: boolean;
  message?: string;
  data?:
    | ApiVisitorItem[]
    | {
        visitors?: ApiVisitorItem[];
        items?: ApiVisitorItem[];
        rows?: ApiVisitorItem[];
        list?: ApiVisitorItem[];
        pagination?: VisitorsPagination;
      };
  visitors?: ApiVisitorItem[];
  pagination?: VisitorsPagination;
}

export interface VisitorDetailResponse {
  success?: boolean;
  status?: boolean;
  message?: string;
  data?:
    | ApiVisitorItem
    | {
        visitor?: ApiVisitorItem;
      };
}

export interface VisitorsState {
  visitors: ApiVisitorItem[];
  pagination: VisitorsPagination | null;
  activeStatus: string | null;
  loading: boolean;
  error: string | null;
  visitorDetail: ApiVisitorItem | null;
  detailLoading: boolean;
  detailError: string | null;
}
