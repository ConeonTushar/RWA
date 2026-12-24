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

const formatDurationMinutes = (minutes?: number | null): string | undefined => {
  if (typeof minutes !== 'number' || Number.isNaN(minutes) || minutes < 0) {
    return undefined;
  }
  const hrs = Math.floor(minutes / 60);
  const mins = Math.round(minutes % 60);
  if (hrs > 0 && mins > 0) {
    return `${hrs}h ${mins}m`;
  }
  if (hrs > 0) {
    return `${hrs}h`;
  }
  return `${mins}m`;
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
  const tower = item.tower || item.towerName;
  const flatNo = item.flatNo || item.flatNumber || item.unitNumber;
  if (tower && flatNo) {
    return `${tower} - ${flatNo}`;
  }
  return flatNo || tower || '-';
};

const resolveGuardName = (item: ApiVisitorItem): string => {
  const direct =
    item.guardName || item.checkedInGuardName || item.checkedOutGuardName;
  if (direct && direct.trim()) {
    return direct.trim();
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
    item.expectedArrival ||
    item.expectedTime ||
    item.createdAt ||
    undefined;
  const rawExit =
    item.exitTime || item.exitedAt || item.checkOutTime || undefined;

  return {
    id: String(
      item.visitLogId ??
        item.id ??
        item.visitorId ??
        `${item.name || item.visitorName || 'visitor'}-${rawEntry || ''}`,
    ),
    visitLogId: item.visitLogId ?? item.id ?? item.visitorId ?? undefined,
    name: item.name || item.visitorName || item.fullName || 'Unknown Visitor',
    flat: resolveFlatLabel(item),
    visitorType: normalizeVisitorType(
      item.visitorType || item.type || item.category || item.purpose || undefined,
    ),
    guardName: resolveGuardName(item),
    entryTime: formatTimeValue(rawEntry),
    exitTime: rawExit ? formatTimeValue(rawExit) : undefined,
    timeInside:
      item.timeInside ||
      item.duration ||
      formatDurationMinutes(item.durationMinutes),
    status,
    logTab,
    avatarUrl:
      item.visitorPhoto ||
      item.avatarUrl ||
      item.photoUrl ||
      item.profilePhotoUrl ||
      item.image ||
      undefined,
    mobileNumber: item.mobileNumber || undefined,
    purpose: item.purpose || undefined,
    vehicleNumber: item.vehicleNumber || undefined,
    vehicleType: item.vehicleType || undefined,
    notes: item.notes || undefined,
    approvalStatus: item.approvalStatus || undefined,
  };
};
