import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { getData, postData } from '../../../services/httpServices';
import { GUARDS_API_URLS } from './GuardsConstants';
import {
  CreatedGuardData,
  CreateGuardPayload,
  CreateGuardResponse,
  GuardListItem,
  GuardsListResponse,
  GuardsState,
  SocietyGateItem,
  SocietyGatesResponse,
} from './GuardsTypes';

const initialState: GuardsState = {
  guards: [],
  totalGuards: 0,
  guardsLoading: false,
  guardsError: null,
  gates: [],
  gatesLoading: false,
  gatesError: null,
  creatingGuard: false,
  createGuardError: null,
  createdGuard: null,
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

const guardsSlice = createSlice({
  name: 'guards',
  initialState,
  reducers: {
    clearCreatedGuard: state => {
      state.createdGuard = null;
      state.createGuardError = null;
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
      });
  },
});

export const { clearCreatedGuard } = guardsSlice.actions;
export default guardsSlice.reducer;
