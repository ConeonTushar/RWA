export type EventStatus = 'upcoming' | 'past';

export interface EventItemData {
  id: string;
  name: string;
  dateTimeLabel: string;
  location: string;
  rsvpCount: number;
  maxGuests: number;
  rsvpOpen: boolean;
  feePerPerson?: string;
  status: EventStatus;
  imageUrl?: string;
}
