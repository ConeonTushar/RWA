export interface RoleOption {
  id: number;
  roleName: string;
  roleCode: string;
  description?: string;
  roleType?: string;
}

export interface UserProfile {
  id: number;
  mobile: string;
  fullName: string | null;
  email: string | null;
  role: string | number | null;
  profileImage: string | null;
  status?: string;
  createdAt?: string;
  updatedAt?: string;
  isProfileCompleted?: boolean;
}

export interface AuthState {
  loading: boolean;
  error: string | null;
  token: string | null;
  mobile: string;
  onboardingProgress: any | null;
  roles: RoleOption[];
  rolesLoading: boolean;
  profile: UserProfile | null;
  profileLoading: boolean;
}
