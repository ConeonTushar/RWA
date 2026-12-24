import { IncidentItemData } from '../../../components/incidents/types';
import { ApiIncidentItem } from './IncidentsTypes';

export const formatIncidentTimestamp = (isoDate?: string | null): string => {
  if (!isoDate) {
    return '-';
  }
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return '-';
  }

  const now = new Date();
  const isToday =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate();

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const isYesterday =
    date.getFullYear() === yesterday.getFullYear() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getDate() === yesterday.getDate();

  const timePart = date.toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
  });

  if (isToday) {
    return `Today · ${timePart}`;
  }
  if (isYesterday) {
    return `Yesterday · ${timePart}`;
  }

  const datePart = date.toLocaleDateString([], {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  return `${datePart} · ${timePart}`;
};

export const mapApiIncidentToItem = (
  item: ApiIncidentItem,
): IncidentItemData => {
  const guardName =
    item.guardName ||
    (item.guardUserId ? `Guard #${item.guardUserId}` : 'Guard');
  const gate =
    item.gateName || (item.gateId ? `Gate #${item.gateId}` : 'Gate');
  const timestamp = formatIncidentTimestamp(item.reportedAt || item.createdAt);

  return {
    id: String(item.id),
    title: item.title || 'Incident',
    guardName,
    gate,
    timestamp,
    detailTimestamp: `${gate} · ${timestamp}`,
    description: item.description || '',
    guardNotes: item.guardNotes || '-',
    status: item.status === 'closed' ? 'closed' : 'open',
    incidentImages: Array.isArray(item.incidentImages)
      ? item.incidentImages
      : [],
    dutyStatus: item.dutyStatus,
    reportedAt: item.reportedAt,
    closedAt: item.closedAt,
    outcome: item.outcome ?? undefined,
    closeNote: item.closingNote ?? undefined,
  };
};
