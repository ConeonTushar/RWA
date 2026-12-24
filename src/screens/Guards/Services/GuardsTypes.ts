export interface SocietyGateItem {
  id: number;
  societyId: number;
  gateName: string;
  isMainGate: number;
  isAlwaysOpen: number;
  openTime: string | null;
  closeTime: string | null;
  status: number | string;
  createdAt?: string;
  updatedAt?: string;
}

export interface SocietyGatesResponse {
  status: boolean;
  statusCode: number;
  message: string;
  data: {
    societyId: number;
    numberOfGates: number;
    gates: SocietyGateItem[];
  };
}

export interface PickedGuardFile {
  uri: string;
  type?: string;
  name?: string;
}

export interface CreateGuardPayload {
  fullName: string;
  mobile: string;
  email?: string;
  initialPin: string;
  societyId: number | string;
  societyName: string;
  gateId: number | string;
  gateName: string;
  role: string;
  shift: string;
  workingDays: string[];
  profileImage?: PickedGuardFile | null;
  identityProof?: PickedGuardFile | null;
}

export interface CreatedGuardData {
  guardUserId: number;
  guardId: string;
  fullName: string;
  mobile: string;
  email: string | null;
  profileImage: string | null;
  identityProof: string | null;
  societyId: number;
  societyName: string;
  gateId: number;
  gateName: string;
  role: string;
  shift: string;
  workingDays: string[];
  initialPin: string;
}

export interface CreateGuardResponse {
  status: boolean;
  statusCode: number;
  message: string;
  data: CreatedGuardData;
}

export interface GuardListItem {
  id: number;
  guardId: string;
  guardName: string;
  profileImage: string | null;
  gateName: string;
  shift: string;
  dutyStatus: string;
}

export interface GuardsListResponse {
  status: boolean;
  statusCode: number;
  message: string;
  data: {
    totalGuards: number;
    guards: GuardListItem[];
  };
}

export interface GuardAssignment {
  id: number;
  societyId: number;
  societyName: string;
  gateId: number;
  gateName: string;
  role: string;
  shift: string;
  workingDays: string[];
  status: string;
}

export interface GuardDetailData {
  id: number;
  guardId: string;
  fullName: string;
  mobile: string;
  email: string | null;
  profileImage: string | null;
  identityProof: string | null;
  status: string;
  role?: string;
  societyId?: number;
  societyName?: string;
  gateId?: number;
  gateName?: string;
  shift?: string;
  workingDays?: string[];
  failedAttempts?: number;
  blockedUntil?: string | null;
  lastLoginAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
  assignment?: GuardAssignment | null;
}

export interface GuardDetailResponse {
  status: boolean;
  statusCode: number;
  message: string;
  data: GuardDetailData;
}

export interface UpdateGuardPayload {
  id: number | string;
  fullName: string;
  mobile: string;
  email?: string;
  societyId: number | string;
  societyName: string;
  gateId: number | string;
  gateName: string;
  role: string;
  shift: string;
  workingDays: string[];
  status: string;
  profileImage?: PickedGuardFile | null;
  identityProof?: PickedGuardFile | null;
}

export interface UpdatedGuardData {
  id: number;
  guardId: string;
  fullName: string;
  mobile: string;
  email: string | null;
  profileImage: string | null;
  identityProof: string | null;
  status: string;
  societyId: number;
  societyName: string;
  gateId: number;
  gateName: string;
  role: string;
  shift: string;
  workingDays: string[];
}

export interface UpdateGuardResponse {
  status: boolean;
  statusCode: number;
  message: string;
  data: UpdatedGuardData;
}

export interface GuardsState {
  guards: GuardListItem[];
  totalGuards: number;
  guardsLoading: boolean;
  guardsError: string | null;
  guardDetail: GuardDetailData | null;
  guardDetailLoading: boolean;
  guardDetailError: string | null;
  gates: SocietyGateItem[];
  gatesLoading: boolean;
  gatesError: string | null;
  creatingGuard: boolean;
  createGuardError: string | null;
  createdGuard: CreatedGuardData | null;
  updatingGuard: boolean;
  updateGuardError: string | null;
}
