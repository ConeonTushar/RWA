import {
  VisitorBadgeStatus,
  VisitorItemData,
  VisitorLogTab,
} from '../../../components/visitors';
import { ApiVisitorItem } from './VisitorsTypes';

const formatTimeValue = (value?: string): string => {
  if (!value) {
    return '-';
  }
  const trimmed = value.trim();
  if (!trimmed) {
    return '-';
  }
  // If already a human-readable time like "10:15 AM", return as-is
  if (/^\d{1,2}:\d{2}(\s?[APap][Mm])?$/.test(trimmed)) {
    return trimmed;
  }
  const date = new Date(trimmed);
  if (Number.isNaN(date.getTime())) {
    return trimmed;
  }
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
};

const normalizeVisitorType = (
  rawType?: string,
): VisitorItemData['visitorType'] => {
  const normalized = (rawType || '').trim().toLowerCase();
  if (normalized.includes('delivery')) {
    return 'Delivery';
  }
  if (normalized.includes('daily') || normalized.includes('help') || normalized.includes('staff')) {
    return 'Daily help';
  }
  return 'Guest';
};

const normalizeStatusAndTab = (
  rawStatus?: string,
  fallbackTab: VisitorLogTab = 'inside',
): { status: VisitorBadgeStatus; logTab: VisitorLogTab } => {
  const normalized = (rawStatus || '').trim().toLowerCase();
  if (normalized === 'exited' || normalized === 'checked_out' || normalized === 'out') {
    return { status: 'Exited', logTab: 'inside' };
  }
  if (normalized === 'inside' || normalized === 'checked_in' || normalized === 'entered') {
    return { status: 'Inside', logTab: 'inside' };
  }
  if (normalized === 'waiting' || normalized === 'pending') {
    return { status: 'Waiting', logTab: 'waiting' };
  }
  if (normalized === 'expected' || normalized === 'pre_approved' || normalized === 'scheduled') {
    return { status: 'Expected', logTab: 'expected' };
  }

  switch (fallbackTab) {
    case 'waiting':
      return { status: 'Waiting', logTab: 'waiting' };
    case 'expected':
      return { status: 'Expected', logTab: 'expected' };
    case 'inside':
    default:
      return { status: 'Inside', logTab: 'inside' };
  }
};

const resolveFlatLabel = (item: ApiVisitorItem): string => {
  if (typeof item.flat === 'string' && item.flat.trim()) {
    return item.flat.trim();
  }
  if (item.flat && typeof item.flat === 'object') {
    const num = item.flat.flatNumber || item.flat.number;
    if (item.flat.towerName && num) {
      return `${item.flat.towerName}-${num}`;
    }
    if (num) {
      return num;
    }
  }
  if (item.flatNumber && item.towerName) {
    return `${item.towerName}-${item.flatNumber}`;
  }
  return item.flatNumber || item.unitNumber || '-';
};

const resolveGuardName = (item: ApiVisitorItem): string => {
  if (item.guardName && item.guardName.trim()) {
    return item.guardName.trim();
  }
  if (typeof item.guard === 'string' && item.guard.trim()) {
    return item.guard.trim();
  }
  if (item.guard && typeof item.guard === 'object') {
    return item.guard.name || item.guard.fullName || '-';
  }
  return '-';
};

export const mapApiVisitorToItem = (
  item: ApiVisitorItem,
  fallbackTab: VisitorLogTab = 'inside',
): VisitorItemData => {
  const { status, logTab } = normalizeStatusAndTab(
    item.status || item.logTab,
    fallbackTab,
  );

  const rawEntry =
    item.entryTime ||
    item.enteredAt ||
    item.checkInTime ||
    item.expectedTime ||
    item.createdAt;
  const rawExit = item.exitTime || item.exitedAt || item.checkOutTime;

  return {
    id: String(
      item.visitLogId ??
        item.id ??
        item.visitorId ??
        `${item.name || 'visitor'}-${rawEntry || ''}`,
    ),
    visitLogId: item.visitLogId ?? item.id ?? item.visitorId,
    name: item.name || item.visitorName || item.fullName || 'Unknown Visitor',
    flat: resolveFlatLabel(item),
    visitorType: normalizeVisitorType(
      item.visitorType || item.type || item.category || item.purpose,
    ),
    guardName: resolveGuardName(item),
    entryTime: formatTimeValue(rawEntry),
    exitTime: rawExit ? formatTimeValue(rawExit) : undefined,
    timeInside: item.timeInside || item.duration || undefined,
    status,
    logTab,
    avatarUrl:
      item.avatarUrl ||
      item.photoUrl ||
      item.profilePhotoUrl ||
      item.image ||
      undefined,
  };
};
