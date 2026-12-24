import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { getData, postData } from '../../../services/httpServices';
import { EMERGENCY_BROADCAST_API_URLS } from './EmergencyBroadcastConstants';
import {
  BroadcastListApiResponse,
  BroadcastOptionsApiResponse,
  BroadcastOptionsData,
  EmergencyBroadcastItem,
  EmergencyBroadcastState,
  SendBroadcastApiResponse,
  SendBroadcastPayload,
} from './EmergencyBroadcastTypes';

const initialState: EmergencyBroadcastState = {
  optionsLoading: false,
  optionsError: null,
  sendLoading: false,
  sendError: null,
  listLoading: false,
  listError: null,
  broadcastTypes: [],
  recipients: [],
  broadcasts: [],
};

export const fetchBroadcastOptions = createAsyncThunk(
  'emergencyBroadcast/fetchBroadcastOptions',
  async (_, { rejectWithValue }) => {
    try {
      const result: any = await getData({
        url: EMERGENCY_BROADCAST_API_URLS.OPTIONS,
        allowCallWithoutToken: false,
      });

      if (typeof result === 'string') {
        return rejectWithValue(result);
      }
      if (result?.status === false || result?.success === false) {
        return rejectWithValue(
          result?.message || 'Failed to fetch broadcast options',
        );
      }

      const payload = (result as BroadcastOptionsApiResponse)?.data;
      return {
        broadcastTypes: Array.isArray(payload?.broadcastTypes)
          ? payload.broadcastTypes
          : [],
        recipients: Array.isArray(payload?.recipients)
          ? payload.recipients
          : [],
      } as BroadcastOptionsData;
    } catch (error: any) {
      return rejectWithValue(
        error?.message || 'Failed to fetch broadcast options',
      );
    }
  },
);

export const sendEmergencyBroadcast = createAsyncThunk(
  'emergencyBroadcast/sendEmergencyBroadcast',
  async (payload: SendBroadcastPayload, { rejectWithValue }) => {
    try {
      const result: any = await postData({
        url: EMERGENCY_BROADCAST_API_URLS.SEND,
        body: payload,
        allowCallWithoutToken: false,
      });

      if (typeof result === 'string') {
        return rejectWithValue(result);
      }
      if (result?.status === false || result?.success === false) {
        return rejectWithValue(
          result?.message || 'Failed to send emergency broadcast',
        );
      }

      return result as SendBroadcastApiResponse;
    } catch (error: any) {
      return rejectWithValue(
        error?.message || 'Failed to send emergency broadcast',
      );
    }
  },
);

export const fetchBroadcastList = createAsyncThunk<
  EmergencyBroadcastItem[],
  void,
  { rejectValue: string }
>('emergencyBroadcast/fetchBroadcastList', async (_, { rejectWithValue }) => {
  try {
    const result: any = await getData({
      url: EMERGENCY_BROADCAST_API_URLS.LIST,
      allowCallWithoutToken: false,
    });

    if (typeof result === 'string') {
      return rejectWithValue(result);
    }
    if (result?.status === false || result?.success === false) {
      return rejectWithValue(
        result?.message || 'Failed to fetch emergency broadcast list',
      );
    }

    const payload = (result as BroadcastListApiResponse)?.data;
    return Array.isArray(payload?.broadcasts) ? payload.broadcasts : [];
  } catch (error: any) {
    return rejectWithValue(
      error?.message || 'Failed to fetch emergency broadcast list',
    );
  }
});

const emergencyBroadcastSlice = createSlice({
  name: 'emergencyBroadcast',
  initialState,
  reducers: {
    clearEmergencyBroadcastError: state => {
      state.optionsError = null;
      state.sendError = null;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchBroadcastOptions.pending, state => {
        state.optionsLoading = true;
        state.optionsError = null;
      })
      .addCase(fetchBroadcastOptions.fulfilled, (state, action) => {
        state.optionsLoading = false;
        state.broadcastTypes = action.payload.broadcastTypes;
        state.recipients = action.payload.recipients;
      })
      .addCase(fetchBroadcastOptions.rejected, (state, action) => {
        state.optionsLoading = false;
        state.optionsError =
          (action.payload as string) || 'Failed to fetch broadcast options';
      })
      .addCase(sendEmergencyBroadcast.pending, state => {
        state.sendLoading = true;
        state.sendError = null;
      })
      .addCase(sendEmergencyBroadcast.fulfilled, state => {
        state.sendLoading = false;
      })
      .addCase(sendEmergencyBroadcast.rejected, (state, action) => {
        state.sendLoading = false;
        state.sendError =
          (action.payload as string) || 'Failed to send emergency broadcast';
      })
      .addCase(fetchBroadcastList.pending, state => {
        state.listLoading = true;
        state.listError = null;
      })
      .addCase(fetchBroadcastList.fulfilled, (state, action) => {
        state.listLoading = false;
        state.broadcasts = action.payload;
      })
      .addCase(fetchBroadcastList.rejected, (state, action) => {
        state.listLoading = false;
        state.listError =
          (action.payload as string) ||
          'Failed to fetch emergency broadcast list';
      });
  },
});

export const { clearEmergencyBroadcastError } = emergencyBroadcastSlice.actions;
export default emergencyBroadcastSlice.reducer;
