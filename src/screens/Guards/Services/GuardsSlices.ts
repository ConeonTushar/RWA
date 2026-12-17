import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { getData, patchData, postData } from '../../../services/httpServices';
import { GUARDS_API_URLS } from './GuardsConstants';
import {
  CreatedGuardData,
  CreateGuardPayload,
  CreateGuardResponse,
  GuardDetailData,
  GuardDetailResponse,
  GuardListItem,
  GuardsListResponse,
  GuardsState,
  SocietyGateItem,
  SocietyGatesResponse,
  UpdatedGuardData,
  UpdateGuardPayload,
  UpdateGuardResponse,
} from './GuardsTypes';

const initialState: GuardsState = {
  guards: [],
  totalGuards: 0,
  guardsLoading: false,
  guardsError: null,
  guardDetail: null,
  guardDetailLoading: false,
  guardDetailError: null,
  gates: [],
  gatesLoading: false,
  gatesError: null,
  creatingGuard: false,
  createGuardError: null,
  createdGuard: null,
  updatingGuard: false,
  updateGuardError: null,
};

const buildCreateGuardFormData = (payload: CreateGuardPayload): FormData => {
  const formData = new FormData();
  formData.append('fullName', payload.fullName);
  formData.append('mobile', payload.mobile);
  if (payload.email) {
    formData.append('email', payload.email);
  }
  formData.append('initialPin', payload.initialPin);
  formData.append('societyId', String(payload.societyId));
  formData.append('societyName', payload.societyName);
  formData.append('gateId', String(payload.gateId));
  formData.append('gateName', payload.gateName);
  formData.append('role', payload.role);
  formData.append('shift', payload.shift);
  formData.append('workingDays', JSON.stringify(payload.workingDays));

  if (payload.profileImage?.uri) {
    formData.append('profileImage', {
      uri: payload.profileImage.uri,
      name: payload.profileImage.name || 'profile.jpg',
      type: payload.profileImage.type || 'image/jpeg',
    } as any);
  }

  if (payload.identityProof?.uri) {
    formData.append('identityProof', {
      uri: payload.identityProof.uri,
      name: payload.identityProof.name || 'identity-proof.jpg',
      type: payload.identityProof.type || 'image/jpeg',
    } as any);
  }

  return formData;
};

const buildUpdateGuardFormData = (payload: UpdateGuardPayload): FormData => {
  const formData = new FormData();
  formData.append('fullName', payload.fullName);
  formData.append('mobile', payload.mobile);
  if (payload.email !== undefined) {
    formData.append('email', payload.email);
  }
  formData.append('societyId', String(payload.societyId));
  formData.append('societyName', payload.societyName);
  formData.append('gateId', String(payload.gateId));
  formData.append('gateName', payload.gateName);
  formData.append('role', payload.role);
  formData.append('shift', payload.shift);
  formData.append('workingDays', JSON.stringify(payload.workingDays));
  formData.append('status', payload.status);

  if (payload.profileImage?.uri) {
    formData.append('profileImage', {
      uri: payload.profileImage.uri,
      name: payload.profileImage.name || 'profile.jpg',
      type: payload.profileImage.type || 'image/jpeg',
    } as any);
  }

  if (payload.identityProof?.uri) {
    formData.append('identityProof', {
      uri: payload.identityProof.uri,
      name: payload.identityProof.name || 'identity-proof.jpg',
      type: payload.identityProof.type || 'image/jpeg',
    } as any);
  }

  return formData;
};

export const fetchGuards = createAsyncThunk<
  { guards: GuardListItem[]; totalGuards: number },
  void,
  { rejectValue: string }
>('guards/fetchGuards', async (_, { rejectWithValue }) => {
  try {
    const result: any = await getData({
      url: GUARDS_API_URLS.LIST,
      allowCallWithoutToken: false,
    });

    if (typeof result === 'string') {
      return rejectWithValue(result);
    }
    if (result?.status === false || result?.success === false) {
      return rejectWithValue(result?.message || 'Failed to fetch guards');
    }

    const data = (result as GuardsListResponse)?.data;
    const guards = Array.isArray(data?.guards) ? data.guards : [];
    const totalGuards =
      typeof data?.totalGuards === 'number' ? data.totalGuards : guards.length;

    return { guards, totalGuards };
  } catch (error: any) {
    return rejectWithValue(error?.message || 'Failed to fetch guards');
  }
});

export const fetchGuardDetail = createAsyncThunk<
  GuardDetailData,
  number | string,
  { rejectValue: string }
>('guards/fetchGuardDetail', async (guardId, { rejectWithValue }) => {
  try {
    const result: any = await getData({
      url: GUARDS_API_URLS.DETAIL(guardId),
      allowCallWithoutToken: false,
    });

    if (typeof result === 'string') {
      return rejectWithValue(result);
    }
    if (result?.status === false || result?.success === false) {
      return rejectWithValue(result?.message || 'Failed to fetch guard details');
    }

    const data = (result as GuardDetailResponse)?.data;
    if (!data) {
      return rejectWithValue('Invalid response from server');
    }
    return data;
  } catch (error: any) {
    return rejectWithValue(error?.message || 'Failed to fetch guard details');
  }
});

export const fetchSocietyGates = createAsyncThunk<
  SocietyGateItem[],
  number | string,
  { rejectValue: string }
>('guards/fetchSocietyGates', async (societyId, { rejectWithValue }) => {
  try {
    const result: any = await getData({
      url: GUARDS_API_URLS.SOCIETY_GATES(societyId),
      allowCallWithoutToken: false,
    });

    if (typeof result === 'string') {
      return rejectWithValue(result);
    }
    if (result?.status === false || result?.success === false) {
      return rejectWithValue(result?.message || 'Failed to fetch society gates');
    }

    const gates = (result as SocietyGatesResponse)?.data?.gates;
    return Array.isArray(gates) ? gates : [];
  } catch (error: any) {
    return rejectWithValue(error?.message || 'Failed to fetch society gates');
  }
});

export const createGuard = createAsyncThunk<
  CreatedGuardData,
  CreateGuardPayload,
  { rejectValue: string }
>('guards/createGuard', async (payload, { rejectWithValue }) => {
  try {
    const result: any = await postData({
      url: GUARDS_API_URLS.CREATE_GUARD,
      body: buildCreateGuardFormData(payload),
      allowCallWithoutToken: false,
    });

    if (typeof result === 'string') {
      return rejectWithValue(result);
    }
    if (result?.status === false || result?.success === false) {
      return rejectWithValue(result?.message || 'Failed to create guard');
    }

    const data = (result as CreateGuardResponse)?.data;
    if (!data) {
      return rejectWithValue('Invalid response from server');
    }
    return data;
  } catch (error: any) {
    return rejectWithValue(error?.message || 'Failed to create guard');
  }
});

export const updateGuard = createAsyncThunk<
  UpdatedGuardData,
  UpdateGuardPayload,
  { rejectValue: string }
>('guards/updateGuard', async (payload, { rejectWithValue }) => {
  try {
    const result: any = await patchData({
      url: GUARDS_API_URLS.UPDATE_GUARD(payload.id),
      body: buildUpdateGuardFormData(payload),
      allowCallWithoutToken: false,
    });

    if (typeof result === 'string') {
      return rejectWithValue(result);
    }
    if (result?.status === false || result?.success === false) {
      return rejectWithValue(result?.message || 'Failed to update guard');
    }

    const data = (result as UpdateGuardResponse)?.data;
    if (!data) {
      return rejectWithValue('Invalid response from server');
    }
    return data;
  } catch (error: any) {
    return rejectWithValue(error?.message || 'Failed to update guard');
  }
});

const guardsSlice = createSlice({
  name: 'guards',
  initialState,
  reducers: {
    clearCreatedGuard: state => {
      state.createdGuard = null;
      state.createGuardError = null;
    },
    clearGuardDetail: state => {
      state.guardDetail = null;
      state.guardDetailError = null;
      state.guardDetailLoading = false;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchGuards.pending, state => {
        state.guardsLoading = true;
        state.guardsError = null;
      })
      .addCase(fetchGuards.fulfilled, (state, action) => {
        state.guardsLoading = false;
        state.guards = action.payload.guards;
        state.totalGuards = action.payload.totalGuards;
      })
      .addCase(fetchGuards.rejected, (state, action) => {
        state.guardsLoading = false;
        state.guardsError =
          action.payload || action.error.message || 'Failed to fetch guards';
      })
      .addCase(fetchGuardDetail.pending, state => {
        state.guardDetailLoading = true;
        state.guardDetailError = null;
      })
      .addCase(fetchGuardDetail.fulfilled, (state, action) => {
        state.guardDetailLoading = false;
        state.guardDetail = action.payload;
      })
      .addCase(fetchGuardDetail.rejected, (state, action) => {
        state.guardDetailLoading = false;
        state.guardDetailError =
          action.payload ||
          action.error.message ||
          'Failed to fetch guard details';
      })
      .addCase(fetchSocietyGates.pending, state => {
        state.gatesLoading = true;
        state.gatesError = null;
      })
      .addCase(fetchSocietyGates.fulfilled, (state, action) => {
        state.gatesLoading = false;
        state.gates = action.payload;
      })
      .addCase(fetchSocietyGates.rejected, (state, action) => {
        state.gatesLoading = false;
        state.gatesError =
          action.payload || action.error.message || 'Failed to fetch gates';
      })
      .addCase(createGuard.pending, state => {
        state.creatingGuard = true;
        state.createGuardError = null;
      })
      .addCase(createGuard.fulfilled, (state, action) => {
        state.creatingGuard = false;
        state.createdGuard = action.payload;
      })
      .addCase(createGuard.rejected, (state, action) => {
        state.creatingGuard = false;
        state.createGuardError =
          action.payload || action.error.message || 'Failed to create guard';
      })
      .addCase(updateGuard.pending, state => {
        state.updatingGuard = true;
        state.updateGuardError = null;
      })
      .addCase(updateGuard.fulfilled, (state, action) => {
        state.updatingGuard = false;
        const updated = action.payload;
        state.guardDetail = {
          ...(state.guardDetail ?? {}),
          id: updated.id,
          guardId: updated.guardId,
          fullName: updated.fullName,
          mobile: updated.mobile,
          email: updated.email,
          profileImage: updated.profileImage,
          identityProof: updated.identityProof,
          status: updated.status,
          role: updated.role,
          societyId: updated.societyId,
          societyName: updated.societyName,
          gateId: updated.gateId,
          gateName: updated.gateName,
          shift: updated.shift,
          workingDays: updated.workingDays,
          assignment: {
            id: state.guardDetail?.assignment?.id ?? updated.id,
            societyId: updated.societyId,
            societyName: updated.societyName,
            gateId: updated.gateId,
            gateName: updated.gateName,
            role: updated.role,
            shift: updated.shift,
            workingDays: updated.workingDays,
            status: updated.status,
          },
        };
        state.guards = state.guards.map(item =>
          item.id === updated.id
            ? {
                ...item,
                guardId: updated.guardId,
                guardName: updated.fullName,
                profileImage: updated.profileImage,
                gateName: updated.gateName,
                shift: updated.shift,
              }
            : item,
        );
      })
      .addCase(updateGuard.rejected, (state, action) => {
        state.updatingGuard = false;
        state.updateGuardError =
          action.payload || action.error.message || 'Failed to update guard';
      });
  },
});

export const { clearCreatedGuard, clearGuardDetail } = guardsSlice.actions;
export default guardsSlice.reducer;
