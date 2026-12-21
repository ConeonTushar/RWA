import moment from 'moment';
import { EventItemData, EventStatus } from '../../../components/events';
import { EventApiItem, EventFilterParam } from './EventsTypes';

export const formatEventDateTimeLabel = (
  eventDate?: string,
  startTime?: string,
  endTime?: string | null,
): string => {
  if (!eventDate && !startTime) {
    return 'Date TBD';
  }
  const parsed = eventDate ? moment(eventDate) : null;
  const datePart =
    parsed && parsed.isValid() ? parsed.format('DD MMM') : eventDate || '';
  const timePart =
    startTime && endTime
      ? `${startTime} - ${endTime}`
      : startTime || endTime || '';
  if (datePart && timePart) {
    return `${datePart} · ${timePart}`;
  }
  return datePart || timePart || 'Date TBD';
};

export const mapApiEventToCardData = (
  item: EventApiItem,
  fallbackStatus: EventFilterParam = 'upcoming',
): EventItemData => {
  const rawStatus = item.status?.toLowerCase();
  const normalizedStatus: EventStatus =
    rawStatus === 'past' || fallbackStatus === 'past'
      ? 'past'
      : rawStatus === 'pending' || fallbackStatus === 'pending'
        ? 'pending'
        : 'upcoming';

  const rsvpCount =
    item.registrationCount ??
    item.rsvpCount ??
    item.attendeesCount ??
    item.registeredCount ??
    0;

  const capacity = item.maxCapacity ?? item.maxGuests;
  const maxGuests = typeof capacity === 'number' && capacity > 0 ? capacity : 100;

  const rawFee = item.price ?? item.feePerPerson;
  const numericFee = rawFee != null ? Number(rawFee) : 0;
  const isFree =
    item.isFree !== undefined ? item.isFree : !Number.isFinite(numericFee) || numericFee <= 0;

  return {
    id: String(item.id),
    name: item.title || item.name || 'Untitled Event',
    subtitle: item.subtitle || undefined,
    description: item.description || undefined,
    dateTimeLabel: formatEventDateTimeLabel(
      item.eventDate,
      item.startTime,
      item.endTime,
    ),
    eventDate: item.eventDate || undefined,
    startTime: item.startTime || undefined,
    endTime: item.endTime || undefined,
    location: item.venue || item.location || 'Society Clubhouse',
    organizerName: item.organizerName || undefined,
    organizerRole: item.organizerRole || undefined,
    rsvpCount,
    maxGuests,
    rsvpOpen:
      typeof item.rsvpOpen === 'boolean'
        ? item.rsvpOpen
        : normalizedStatus === 'upcoming',
    feePerPerson: !isFree && rawFee != null ? String(rawFee) : undefined,
    status: normalizedStatus,
    imageUrl: item.bannerUrl || item.imageUrl || undefined,
    isFree,
    isRegistered: Boolean(item.isRegistered || item.registrationNo),
    registrationNo: item.registrationNo || undefined,
    eventStatus: item.status,
  };
};
