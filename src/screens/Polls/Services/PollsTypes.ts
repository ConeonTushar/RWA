export interface PollOptionApiItem {
  id: number;
  optionText: string;
  votesCount?: number;
  percentage?: number;
}

export interface PollApiItem {
  id: number;
  societyId?: number;
  createdBy?: number;
  question: string;
  description?: string | null;
  options: Array<string | PollOptionApiItem>;
  audience?: string;
  visibility?: string;
  pollType: string;
  status: string;
  totalVotes?: number;
  totalParticipants?: number;
  hasVoted?: boolean;
  myOptionIds?: number[];
  closingDate: string;
  createdAt?: string;
}

export interface PollsPagination {
  page: number;
  limit: number;
  totalRecords: number;
  totalPages: number;
}

export interface PollsListData {
  polls: PollApiItem[];
  pagination: PollsPagination;
}

export interface PollsListApiResponse {
  status: boolean;
  statusCode: number;
  message: string;
  data?: PollsListData | PollApiItem[];
}

export interface FetchPollsParams {
  page?: number;
  limit?: number;
  isRefresh?: boolean;
}

export interface CreatePollPayload {
  question: string;
  description?: string;
  options: string[];
  audience: number | string;
  pollType: 'single_choice' | 'multiple_choice';
  showVoterNames: boolean;
  anonymousVoting: boolean;
  closingDate: string;
  resultsVisibility: 'live' | 'after_closing';
}

export interface CreatePollResponseData {
  id: number;
  societyId?: number;
  question: string;
  description?: string;
  options: string[];
  audience: string;
  pollType: string;
  showVoterNames: boolean;
  anonymousVoting: boolean;
  closingDate: string;
  resultsVisibility: string;
  status: string;
  totalVotes: number;
  createdBy?: number;
  createdAt?: string;
}

export interface CreatePollApiResponse {
  status: boolean;
  statusCode: number;
  message: string;
  data?: CreatePollResponseData;
}

export interface PollResultOptionApi {
  id?: number;
  option?: string;
  optionText?: string;
  votes?: number;
  votesCount?: number;
  percentage: number;
}

export interface PollVoterApi {
  userId: number | string;
  userName: string;
  tower?: string | null;
  flat?: string | null;
  optionId?: number | string;
  optionText?: string;
  votedAt?: string;
}

export interface PollResultsData {
  pollId: number;
  question: string;
  audience?: string;
  pollType: string;
  status: string;
  visibility?: string;
  resultsVisibility?: string;
  resultsAvailable?: boolean;
  closingDate?: string;
  totalVotes: number;
  options: PollResultOptionApi[];
  voters?: PollVoterApi[];
}

export interface PollResultsApiResponse {
  status: boolean;
  statusCode: number;
  message: string;
  data?: PollResultsData;
}

export interface PollAudienceOption {
  id: number;
  name: string;
}

export interface PollAudienceOptionsApiResponse {
  status: boolean;
  statusCode: number;
  message: string;
  data?: PollAudienceOption[];
}

export interface UpdatePollStatusPayload {
  id: number | string;
  status: 'approved' | 'rejected' | 'closed' | 'active';
}

export interface UpdatePollStatusResponseData {
  id: number | string;
  status: string;
}

export interface PollsState {
  polls: PollApiItem[];
  pollsLoading: boolean;
  pollsRefreshing: boolean;
  pollsLoadingMore: boolean;
  pollsError: string | null;
  pollsPagination: PollsPagination | null;
  createLoading: boolean;
  createError: string | null;
  resultsLoading: boolean;
  resultsError: string | null;
  pollResults: PollResultsData | null;
  audienceOptions: PollAudienceOption[];
  audienceLoading: boolean;
  audienceError: string | null;
  updatingPollId: string | null;
}
