export type EventFilterParam = 'upcoming' | 'past' | 'pending';

export interface EventApiItem {
  id: number | string;
  societyId?: number;
  createdBy?: number;
  title?: string;
  name?: string;
  subtitle?: string | null;
  description?: string | null;
  bannerUrl?: string | null;
  imageUrl?: string | null;
  eventDate?: string;
  startTime?: string;
  endDate?: string;
  endTime?: string | null;
  venue?: string;
  location?: string;
  organizerName?: string | null;
  organizerRole?: string | null;
  schedule?: any[];
  registrationDeadline?: string | null;
  maxCapacity?: number | null;
  maxGuests?: number | null;
  isFree?: boolean;
  price?: number | string | null;
  feePerPerson?: number | string | null;
  registrationCount?: number;
  rsvpCount?: number;
  attendeesCount?: number;
  registeredCount?: number;
  rsvpOpen?: boolean;
  isRegistered?: boolean;
  registrationNo?: string | null;
  status?: string;
  createdAt?: string;
}

export interface EventsPagination {
  page: number;
  limit: number;
  totalRecords: number;
  totalPages: number;
}

export interface FetchEventsParams {
  filter?: EventFilterParam;
  page?: number;
  limit?: number;
  isRefresh?: boolean;
}

export interface EventsListResult {
  events: EventApiItem[];
  pagination: EventsPagination;
  filter: EventFilterParam;
}

export interface CreateEventPayload {
  title: string;
  subtitle?: string;
  description?: string;
  bannerUrl?: string;
  eventDate: string;
  startTime: string;
  venue: string;
  isFree: boolean;
  endTime?: string;
  maxCapacity?: number;
  price?: number;
}

export interface CreateEventResponseData {
  id: number;
  title: string;
  status: string;
  eventDate?: string;
  startTime?: string;
  venue?: string;
  isFree?: boolean;
}

export interface RegisterEventPayload {
  eventId: number | string;
  residentName: string;
  attendeesCount: number;
}

export interface RegisterEventResponseData {
  eventId: number | string;
  registrationNo: string;
  status: string;
}

export interface UpdateEventPayload {
  eventId: number | string;
  title?: string;
  subtitle?: string;
  description?: string;
  bannerUrl?: string;
  eventDate?: string;
  startTime?: string;
  endTime?: string;
  venue?: string;
  maxCapacity?: number;
  isFree?: boolean;
  price?: number;
  status?: 'approved' | 'rejected' | 'pending' | string;
  note?: string;
}

export interface EventsState {
  events: EventApiItem[];
  activeFilter: EventFilterParam;
  eventsLoading: boolean;
  eventsRefreshing: boolean;
  eventsLoadingMore: boolean;
  eventsError: string | null;
  eventsPagination: EventsPagination | null;
  createLoading: boolean;
  createError: string | null;
  selectedEvent: EventApiItem | null;
  detailLoading: boolean;
  detailError: string | null;
  registerLoading: boolean;
  cancelRegisterLoading: boolean;
  registerError: string | null;
  updateLoading: boolean;
  updateError: string | null;
}
