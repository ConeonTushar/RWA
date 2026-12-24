import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { AuthState, RoleOption, UserProfile } from './Auth.types';
import { AUTH_API_URLS } from './Auth.constants';
import {
  postData,
  patchData,
  deleteData,
  getData,
} from '../../../services/httpServices';
import asyncStorageService from '../../../services/asyncStorage';
import { RWA_USER_TOKEN_KEY } from '../../../utils/constants';

const initialState: AuthState = {
  loading: false,
  error: null,
  token: null,
  mobile: '',
  onboardingProgress: null,
  roles: [],
  rolesLoading: false,
  profile: null,
  profileLoading: false,
};

export const sendOtp = createAsyncThunk(
  'auth/sendOtp',
  async (mobile: string, { rejectWithValue }) => {
    try {
      const result: any = await postData({
        url: AUTH_API_URLS.SEND_OTP,
        body: { mobile },
        allowCallWithoutToken: true,
      });

      if (typeof result === 'string') return rejectWithValue(result);
      if (!result?.status) {
        return rejectWithValue(result?.message || 'Error sending OTP');
      }
      return { mobile, message: result?.message, data: result.data || result };
    } catch (error: any) {
      return rejectWithValue(error.message || 'Something went wrong');
    }
  },
);

export const resendOtp = createAsyncThunk(
  'auth/resendOtp',
  async (mobile: string, { rejectWithValue }) => {
    try {
      const result: any = await postData({
        url: AUTH_API_URLS.RESEND_OTP,
        body: { mobile },
        allowCallWithoutToken: true,
      });
      if (typeof result === 'string') return rejectWithValue(result);
      if (!result?.status) {
        return rejectWithValue(result?.message || 'Error resending OTP');
      }
      return { mobile, message: result?.message, data: result.data || result };
    } catch (error: any) {
      return rejectWithValue(error.message || 'Something went wrong');
    }
  },
);

export const verifyOtp = createAsyncThunk(
  'auth/verifyOtp',
  async (
    {
      mobile,
      otp,
      fcmToken,
      platform,
    }: {
      mobile: string;
      otp: string;
      fcmToken?: string;
      platform?: string;
    },
    { rejectWithValue },
  ) => {
    try {
      const result: any = await postData({
        url: AUTH_API_URLS.VERIFY_OTP,
        body: { mobile, otp, fcmToken, platform },
        allowCallWithoutToken: true,
      });
      if (typeof result === 'string') return rejectWithValue(result);
      if (!result?.status) {
        return rejectWithValue(result?.message || 'Error verifying OTP');
      }
      const token =
        result?.data?.token ||
        result?.data?.access_token ||
        result?.data?.accessToken ||
        result?.token ||
        result?.access_token ||
        result?.accessToken ||
        null;
      if (token) {
        await asyncStorageService.saveItem(RWA_USER_TOKEN_KEY, token);
      }
      return { token, data: result.data || result };
    } catch (error: any) {
      return rejectWithValue(error.message || 'Something went wrong');
    }
  },
);

export interface SignupPayload {
  fullName: string;
  email?: string;
  role?: string | number | null;
  profileImage?: {
    uri: string;
    type?: string;
    name?: string;
  } | null;
}

const buildUserFormData = (userData: SignupPayload | FormData): FormData => {
  if (userData instanceof FormData) {
    return userData;
  }
  const body = new FormData();
  body.append('fullName', userData.fullName);
  body.append('email', userData.email ?? '');
  if (userData.role !== null && userData.role !== undefined) {
    body.append('role', String(userData.role));
  }
  if (userData.profileImage?.uri) {
    const rawType = userData.profileImage.type || 'image/jpeg';
    const normalizedType =
      rawType.toLowerCase() === 'image/jpg' ? 'image/jpeg' : rawType;
    body.append('profileImage', {
      uri: userData.profileImage.uri,
      type: normalizedType,
      name: userData.profileImage.name || 'profile.jpg',
    } as any);
  }
  return body;
};

export const registerUser = createAsyncThunk(
  'auth/registerUser',
  async (userData: SignupPayload | FormData, { rejectWithValue }) => {
    try {
      const body = buildUserFormData(userData);

      const result: any = await postData({
        url: AUTH_API_URLS.SIGNUP,
        body,
        customHeaders: {
          'Content-Type': 'multipart/form-data',
        },
        allowCallWithoutToken: false,
      });
      if (typeof result === 'string') return rejectWithValue(result);
      if (!result?.status) {
        return rejectWithValue(result?.message || 'Error registering user');
      }
      return result.data || result;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Something went wrong');
    }
  },
);

export const updateUserProfile = createAsyncThunk(
  'auth/updateUserProfile',
  async (userData: SignupPayload | FormData, { rejectWithValue }) => {
    try {
      const body = buildUserFormData(userData);
      console.log('updateUserProfile FormData:', (body as any)?._parts ?? body);

      const result: any = await patchData({
        url: AUTH_API_URLS.SIGNUP,
        body,
        customHeaders: {
          'Content-Type': 'multipart/form-data',
        },
        allowCallWithoutToken: false,
      });
      if (typeof result === 'string') return rejectWithValue(result);
      if (!result?.status) {
        return rejectWithValue(result?.message || 'Error updating profile');
      }
      return result.data
        ? { ...result.data, message: result?.message }
        : result;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Something went wrong');
    }
  },
);

export const fetchRoles = createAsyncThunk(
  'auth/fetchRoles',
  async (_, { rejectWithValue }) => {
    try {
      const result: any = await getData({
        url: AUTH_API_URLS.ROLES,
        allowCallWithoutToken: false,
      });
      if (typeof result === 'string') return rejectWithValue(result);
      if (!result?.status) {
        return rejectWithValue(result?.message || 'Error fetching roles');
      }
      return Array.isArray(result?.data) ? (result.data as RoleOption[]) : [];
    } catch (error: any) {
      return rejectWithValue(error.message || 'Something went wrong');
    }
  },
);

export const fetchProfile = createAsyncThunk(
  'auth/fetchProfile',
  async (_, { rejectWithValue }) => {
    try {
      const result: any = await getData({
        url: AUTH_API_URLS.PROFILE,
        allowCallWithoutToken: false,
      });
      if (typeof result === 'string') return rejectWithValue(result);
      if (!result?.status) {
        return rejectWithValue(result?.message || 'Error fetching profile');
      }
      return (result?.data ?? null) as UserProfile | null;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Something went wrong');
    }
  },
);

export const logoutUser = createAsyncThunk(
  'auth/logoutUser',
  async (_, { rejectWithValue }) => {
    try {
      const result: any = await deleteData({
        url: AUTH_API_URLS.LOGOUT,
        allowCallWithoutToken: false,
      });
      if (typeof result === 'string') return rejectWithValue(result);
      if (!result?.status) {
        return rejectWithValue(result?.message || 'Error logging out');
      }
      await asyncStorageService.removeItem(RWA_USER_TOKEN_KEY);
      return result.data || result;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Something went wrong');
    }
  },
);

export const fetchOnboardingProgress = createAsyncThunk(
  'auth/fetchOnboardingProgress',
  async (_, { rejectWithValue }) => {
    try {
      const result: any = await getData({
        url: AUTH_API_URLS.ONBOARDING_PROGRESS,
        allowCallWithoutToken: false,
      });
      if (typeof result === 'string') {
        return rejectWithValue(result);
      }
      if (result?.status === false || result?.success === false) {
        return rejectWithValue(
          result?.message || 'Failed to fetch onboarding progress',
        );
      }
      return result?.data?.data ?? result?.data ?? result;
    } catch (error: any) {
      return rejectWithValue(
        error?.message || 'Failed to fetch onboarding progress',
      );
    }
  },
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearAuthError: state => {
      state.error = null;
    },
    logout: state => {
      state.token = null;
      state.mobile = '';
    },
  },
  extraReducers: builder => {
    builder
      .addCase(sendOtp.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(sendOtp.fulfilled, (state, action) => {
        state.loading = false;
        state.mobile = action.payload.mobile;
      })
      .addCase(sendOtp.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      .addCase(resendOtp.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(resendOtp.fulfilled, state => {
        state.loading = false;
      })
      .addCase(resendOtp.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      .addCase(verifyOtp.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(verifyOtp.fulfilled, (state, action) => {
        state.loading = false;
        state.token = action.payload.token;
      })
      .addCase(verifyOtp.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      .addCase(registerUser.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, state => {
        state.loading = false;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      .addCase(updateUserProfile.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateUserProfile.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload && typeof action.payload === 'object') {
          state.profile = {
            ...(state.profile || {}),
            ...action.payload,
          };
        }
      })
      .addCase(updateUserProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      .addCase(logoutUser.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(logoutUser.fulfilled, state => {
        state.loading = false;
        state.token = null;
        state.mobile = '';
      })
      .addCase(logoutUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      .addCase(fetchOnboardingProgress.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchOnboardingProgress.fulfilled, (state, action) => {
        state.loading = false;
        state.onboardingProgress = action.payload;
      })
      .addCase(fetchOnboardingProgress.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      .addCase(fetchRoles.pending, state => {
        state.rolesLoading = true;
      })
      .addCase(fetchRoles.fulfilled, (state, action) => {
        state.rolesLoading = false;
        state.roles = action.payload;
      })
      .addCase(fetchRoles.rejected, (state, action) => {
        state.rolesLoading = false;
        state.error = action.payload as string;
      })

      .addCase(fetchProfile.pending, state => {
        state.profileLoading = true;
      })
      .addCase(fetchProfile.fulfilled, (state, action) => {
        state.profileLoading = false;
        state.profile = action.payload;
      })
      .addCase(fetchProfile.rejected, (state, action) => {
        state.profileLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearAuthError, logout } = authSlice.actions;
export default authSlice.reducer;
