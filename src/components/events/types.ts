export type EventStatus = 'upcoming' | 'past' | 'pending';

export interface EventItemData {
  id: string;
  name: string;
  subtitle?: string;
  description?: string;
  dateTimeLabel: string;
  eventDate?: string;
  startTime?: string;
  endTime?: string;
  location: string;
  organizerName?: string;
  organizerRole?: string;
  rsvpCount: number;
  maxGuests: number;
  rsvpOpen: boolean;
  feePerPerson?: string;
  status: EventStatus;
  imageUrl?: string;
  isFree?: boolean;
  isRegistered?: boolean;
  registrationNo?: string;
  eventStatus?: string;
}
