export interface NoticePublishOption {
  id: number;
  name: string;
  value: 'publish_now' | 'schedule' | (string & {});
}

export interface NoticeFilterOption {
  id: number;
  name: string;
  value: string;
}

export interface NoticeFiltersData {
  categories: NoticeFilterOption[];
  audiences: NoticeFilterOption[];
  publishOptions: NoticePublishOption[];
}

export interface NoticeFiltersApiResponse {
  status: boolean;
  statusCode: number;
  message: string;
  data?: NoticeFiltersData;
}

export interface NoticeMenuData {
  categories: NoticeFilterOption[];
  audienceOptions: NoticeFilterOption[];
  publishOptions: NoticePublishOption[];
}

export interface SubmitNoticeAttachment {
  uri: string;
  name: string;
  type: string;
}

export interface SubmitNoticePayload {
  title: string;
  message: string;
  categoryId: number;
  audience: string[];
  scheduledAt?: string;
  attachment?: SubmitNoticeAttachment | null;
}

export interface NoticeSubmitResponseData {
  noticeId: number;
  status: 'published' | 'scheduled';
  scheduledAt: string | null;
  attachments: string[];
}

export interface NoticeSubmitApiResponse {
  status: boolean;
  statusCode: number;
  message: string;
  data?: NoticeSubmitResponseData;
}

export interface NoticeApiItem {
  id: number;
  title: string;
  message: string;
  categoryId: number;
  categoryName: string;
  audience: string[];
  attachments: string[] | null;
  status: string;
  scheduledAt: string | null;
  publishedAt: string | null;
  createdAt: string;
}

export interface NoticesPagination {
  page: number;
  limit: number;
  totalRecords: number;
  totalPages: number;
}

export interface NoticesCounts {
  all: number;
  published: number;
  scheduled: number;
  draft: number;
  waitingForApproval: number;
}

export interface NoticesListData {
  notices: NoticeApiItem[];
  pagination: NoticesPagination;
  counts: NoticesCounts;
}

export interface NoticesListApiResponse {
  status: boolean;
  statusCode: number;
  message: string;
  data?: NoticesListData;
}

export interface FetchNoticesParams {
  page?: number;
  limit?: number;
  isRefresh?: boolean;
}

export interface NoticeDetailData extends NoticeApiItem {
  createdBy?: number;
  approvedBy?: number | null;
  approvedAt?: string | null;
  updatedAt?: string;
}

export interface NoticeDetailApiResponse {
  status: boolean;
  statusCode: number;
  message: string;
  data?: NoticeDetailData;
}

export interface UpdateNoticePayload {
  id: number | string;
  title?: string;
  message?: string;
  categoryId?: number;
  audience?: string[];
  scheduledAt?: string;
  attachment?: SubmitNoticeAttachment | null;
}

export interface NoticeUpdateApiResponse {
  status: boolean;
  statusCode: number;
  message: string;
  data?: NoticeDetailData;
}

export interface NoticeDeleteApiResponse {
  status: boolean;
  statusCode: number;
  message: string;
  data?: null;
}

export interface NoticesState {
  menuLoading: boolean;
  menuError: string | null;
  submitLoading: boolean;
  submitError: string | null;
  noticesLoading: boolean;
  noticesRefreshing: boolean;
  noticesLoadingMore: boolean;
  noticesError: string | null;
  notices: NoticeApiItem[];
  noticesPagination: NoticesPagination | null;
  noticesCounts: NoticesCounts | null;
  detailLoading: boolean;
  detailError: string | null;
  selectedNotice: NoticeDetailData | null;
  categories: NoticeFilterOption[];
  audienceOptions: NoticeFilterOption[];
  publishOptions: NoticePublishOption[];
}
