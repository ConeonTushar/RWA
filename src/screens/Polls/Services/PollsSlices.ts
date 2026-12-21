import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { getData, patchData, postData } from '../../../services/httpServices';
import { POLLS_API_URLS } from './PollsConstants';
import {
  CreatePollApiResponse,
  CreatePollPayload,
  CreatePollResponseData,
  FetchPollsParams,
  PollApiItem,
  PollAudienceOption,
  PollAudienceOptionsApiResponse,
  PollResultsApiResponse,
  PollResultsData,
  PollsListApiResponse,
  PollsListData,
  PollsState,
  UpdatePollStatusPayload,
  UpdatePollStatusResponseData,
} from './PollsTypes';

const initialState: PollsState = {
  polls: [],
  pollsLoading: false,
  pollsRefreshing: false,
  pollsLoadingMore: false,
  pollsError: null,
  pollsPagination: null,
  createLoading: false,
  createError: null,
  resultsLoading: false,
  resultsError: null,
  pollResults: null,
  audienceOptions: [],
  audienceLoading: false,
  audienceError: null,
  updatingPollId: null,
};

export const fetchPolls = createAsyncThunk(
  'polls/fetchPolls',
  async (params: FetchPollsParams | undefined, { rejectWithValue }) => {
    const page = params?.page ?? 1;
    const limit = params?.limit ?? 10;

    try {
      const result: any = await getData({
        url: POLLS_API_URLS.LIST,
        params: { page, limit },
        allowCallWithoutToken: false,
      });

      if (typeof result === 'string') {
        return rejectWithValue(result);
      }
      if (result?.status === false || result?.success === false) {
        return rejectWithValue(result?.message || 'Failed to fetch polls');
      }

      const rawData = (result as PollsListApiResponse)?.data;
      const polls = Array.isArray(rawData)
        ? rawData
        : Array.isArray(rawData?.polls)
          ? rawData.polls
          : [];
      const pagination =
        !Array.isArray(rawData) && rawData?.pagination
          ? rawData.pagination
          : {
              page,
              limit,
              totalRecords: polls.length,
              totalPages: polls.length < limit ? page : page + 1,
            };

      return {
        polls,
        pagination,
      } as PollsListData;
    } catch (error: any) {
      return rejectWithValue(error?.message || 'Failed to fetch polls');
    }
  },
);

export const createPoll = createAsyncThunk(
  'polls/createPoll',
  async (payload: CreatePollPayload, { rejectWithValue }) => {
    try {
      const result: any = await postData({
        url: POLLS_API_URLS.CREATE,
        body: payload,
        allowCallWithoutToken: false,
      });

      if (typeof result === 'string') {
        return rejectWithValue(result);
      }
      if (result?.status === false || result?.success === false) {
        return rejectWithValue(result?.message || 'Failed to create poll');
      }

      const data = (result as CreatePollApiResponse)?.data;
      if (!data) {
        return rejectWithValue('Invalid response from server');
      }

      return data as CreatePollResponseData;
    } catch (error: any) {
      return rejectWithValue(error?.message || 'Failed to create poll');
    }
  },
);

export const fetchPollResults = createAsyncThunk(
  'polls/fetchPollResults',
  async (pollId: number | string, { rejectWithValue }) => {
    try {
      const result: any = await getData({
        url: POLLS_API_URLS.RESULTS(pollId),
        allowCallWithoutToken: false,
      });

      if (typeof result === 'string') {
        return rejectWithValue(result);
      }
      if (result?.status === false || result?.success === false) {
        return rejectWithValue(
          result?.message || 'Failed to fetch poll results',
        );
      }

      const data = (result as PollResultsApiResponse)?.data;
      if (!data) {
        return rejectWithValue('Poll results not found');
      }

      return data as PollResultsData;
    } catch (error: any) {
      return rejectWithValue(error?.message || 'Failed to fetch poll results');
    }
  },
);

export const fetchPollAudienceOptions = createAsyncThunk(
  'polls/fetchPollAudienceOptions',
  async (_, { rejectWithValue }) => {
    try {
      const result: any = await getData({
        url: POLLS_API_URLS.AUDIENCE_OPTIONS,
        allowCallWithoutToken: false,
      });

      if (typeof result === 'string') {
        return rejectWithValue(result);
      }
      if (result?.status === false || result?.success === false) {
        return rejectWithValue(
          result?.message || 'Failed to fetch audience options',
        );
      }

      const data = (result as PollAudienceOptionsApiResponse)?.data;
      return Array.isArray(data) ? (data as PollAudienceOption[]) : [];
    } catch (error: any) {
      return rejectWithValue(
        error?.message || 'Failed to fetch audience options',
      );
    }
  },
);

export const updatePollStatus = createAsyncThunk<
  UpdatePollStatusResponseData & { message?: string },
  UpdatePollStatusPayload,
  { rejectValue: string }
>('polls/updatePollStatus', async ({ id, status }, { rejectWithValue }) => {
  try {
    const result: any = await patchData({
      url: POLLS_API_URLS.UPDATE_STATUS(id),
      body: { status },
      allowCallWithoutToken: false,
    });

    if (typeof result === 'string') {
      return rejectWithValue(result);
    }
    if (result?.status === false || result?.success === false) {
      return rejectWithValue(
        result?.message || 'Failed to update poll status',
      );
    }

    const data = result?.data ?? {};
    return {
      id: data.id ?? id,
      status: data.status ?? status,
      message: result?.message,
    };
  } catch (error: any) {
    return rejectWithValue(
      error?.message || 'Failed to update poll status',
    );
  }
});

const pollsSlice = createSlice({
  name: 'polls',
  initialState,
  reducers: {
    clearPollResults: state => {
      state.pollResults = null;
      state.resultsError = null;
      state.resultsLoading = false;
    },
    clearPollsError: state => {
      state.pollsError = null;
      state.createError = null;
      state.resultsError = null;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchPolls.pending, (state, action) => {
        const page = action.meta.arg?.page ?? 1;
        const isRefresh = action.meta.arg?.isRefresh ?? false;

        state.pollsError = null;
        if (isRefresh) {
          state.pollsRefreshing = true;
        } else if (page > 1) {
          state.pollsLoadingMore = true;
        } else {
          state.pollsLoading = true;
        }
      })
      .addCase(fetchPolls.fulfilled, (state, action) => {
        state.pollsLoading = false;
        state.pollsRefreshing = false;
        state.pollsLoadingMore = false;
        state.pollsPagination = action.payload.pagination;

        const page = action.payload.pagination.page;
        if (page <= 1) {
          state.polls = action.payload.polls;
        } else {
          const existingIds = new Set(state.polls.map(item => item.id));
          const incoming = action.payload.polls.filter(
            item => !existingIds.has(item.id),
          );
          state.polls = [...state.polls, ...incoming];
        }
      })
      .addCase(fetchPolls.rejected, (state, action) => {
        state.pollsLoading = false;
        state.pollsRefreshing = false;
        state.pollsLoadingMore = false;
        state.pollsError =
          (action.payload as string) || 'Failed to fetch polls';
      })
      .addCase(createPoll.pending, state => {
        state.createLoading = true;
        state.createError = null;
      })
      .addCase(createPoll.fulfilled, (state, action) => {
        state.createLoading = false;
        const created: PollApiItem = {
          id: action.payload.id,
          question: action.payload.question,
          description: action.payload.description,
          options: action.payload.options,
          audience: action.payload.audience,
          pollType: action.payload.pollType,
          status: action.payload.status,
          totalVotes: action.payload.totalVotes ?? 0,
          closingDate: action.payload.closingDate,
        };
        const exists = state.polls.some(item => item.id === created.id);
        if (!exists) {
          state.polls = [created, ...state.polls];
        }
      })
      .addCase(createPoll.rejected, (state, action) => {
        state.createLoading = false;
        state.createError =
          (action.payload as string) || 'Failed to create poll';
      })
      .addCase(fetchPollResults.pending, state => {
        state.resultsLoading = true;
        state.resultsError = null;
      })
      .addCase(fetchPollResults.fulfilled, (state, action) => {
        state.resultsLoading = false;
        state.pollResults = action.payload;
      })
      .addCase(fetchPollResults.rejected, (state, action) => {
        state.resultsLoading = false;
        state.resultsError =
          (action.payload as string) || 'Failed to fetch poll results';
      })
      .addCase(fetchPollAudienceOptions.pending, state => {
        state.audienceLoading = true;
        state.audienceError = null;
      })
      .addCase(fetchPollAudienceOptions.fulfilled, (state, action) => {
        state.audienceLoading = false;
        state.audienceOptions = action.payload;
      })
      .addCase(fetchPollAudienceOptions.rejected, (state, action) => {
        state.audienceLoading = false;
        state.audienceError =
          (action.payload as string) || 'Failed to fetch audience options';
      })
      .addCase(updatePollStatus.pending, (state, action) => {
        state.updatingPollId = String(action.meta.arg.id);
      })
      .addCase(updatePollStatus.fulfilled, (state, action) => {
        state.updatingPollId = null;
        state.polls = state.polls.map(item =>
          String(item.id) === String(action.payload.id)
            ? { ...item, status: action.payload.status }
            : item,
        );
      })
      .addCase(updatePollStatus.rejected, state => {
        state.updatingPollId = null;
      });
  },
});

export const { clearPollResults, clearPollsError } = pollsSlice.actions;

export default pollsSlice.reducer;
