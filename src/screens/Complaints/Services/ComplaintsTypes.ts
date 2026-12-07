import {
  ComplaintCommentItem,
  ComplaintFilterCategory,
  ComplaintItemData,
  ComplaintSlaItem,
  ComplaintStatusVariant,
  ComplaintTimelineStep,
} from '../../../components/complaints/types';

export interface ComplaintsPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
}

export interface ComplaintsStats {
  openCount: number;
  inProgressCount: number;
  overdueCount: number;
}

export interface ComplaintsListPayload {
  items: ComplaintItemData[];
  pagination: ComplaintsPagination;
  stats: ComplaintsStats | null;
}

export interface ComplaintsState {
  loading: boolean;
  refreshing: boolean;
  loadingMore: boolean;
  error: string | null;
  items: ComplaintItemData[];
  pagination: ComplaintsPagination;
  stats: ComplaintsStats | null;
  detailLoading: boolean;
  detailError: string | null;
  selectedComplaint: ComplaintItemData | null;
}

export interface FetchComplaintsParams {
  page?: number;
  limit?: number;
  isRefresh?: boolean;
}

const normalizeStatusVariant = (rawStatus?: string): ComplaintStatusVariant => {
  const s = (rawStatus || '').toLowerCase().trim();
  if (s.includes('overdue')) return 'overdue';
  if (s.includes('resolve') || s.includes('closed') || s.includes('complete')) {
    return 'resolved';
  }
  if (s.includes('open') || s.includes('new') || s.includes('pending')) {
    return 'open';
  }
  return 'in_progress';
};

const formatStatusLabel = (
  rawStatus?: string,
  variant?: ComplaintStatusVariant,
): string => {
  if (rawStatus && rawStatus.trim()) {
    return rawStatus
      .replace(/_/g, ' ')
      .replace(/\b\w/g, char => char.toUpperCase());
  }
  switch (variant) {
    case 'overdue':
      return 'Overdue';
    case 'resolved':
      return 'Resolved';
    case 'open':
      return 'Open';
    case 'in_progress':
    default:
      return 'In progress';
  }
};

const normalizeFilterCategory = (
  raw: any,
  variant: ComplaintStatusVariant,
): ComplaintFilterCategory => {
  const category = String(
    raw?.filterCategory ?? raw?.filter_category ?? raw?.tab ?? '',
  )
    .toLowerCase()
    .trim();

  if (category === 'inside' || category === 'expected' || category === 'waiting') {
    return category;
  }
  if (variant === 'open') return 'waiting';
  if (variant === 'resolved') return 'expected';
  return 'inside';
};

const formatRelativeOrDate = (value?: string): string => {
  if (!value) return 'Recently reported';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  const diffMs = Date.now() - date.getTime();
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  if (diffHours < 1) return 'Reported just now';
  if (diffHours < 24) {
    return `Reported ${diffHours} ${diffHours === 1 ? 'hour' : 'hours'} ago`;
  }
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) {
    return `Reported ${diffDays} ${diffDays === 1 ? 'day' : 'days'} ago`;
  }
  return `Reported ${date.toLocaleDateString()}`;
};

const mapSlaMetrics = (rawSla: any): ComplaintSlaItem[] => {
  if (Array.isArray(rawSla)) {
    return rawSla.map(item => ({
      label: String(item?.label ?? item?.name ?? 'SLA'),
      statusLabel: String(item?.statusLabel ?? item?.status ?? 'Pending'),
      statusVariant:
        String(item?.statusVariant ?? item?.status ?? '')
          .toLowerCase()
          .includes('overdue') || item?.isOverdue
          ? 'overdue'
          : 'success',
      progress:
        typeof item?.progress === 'number'
          ? Math.max(0, Math.min(1, item.progress))
          : 1,
      caption: String(item?.caption ?? item?.description ?? ''),
    }));
  }

  if (rawSla && typeof rawSla === 'object') {
    const metrics: ComplaintSlaItem[] = [];
    if (rawSla.responseTime || rawSla.response) {
      const r = rawSla.responseTime || rawSla.response;
      metrics.push({
        label: 'Response time',
        statusLabel: String(r?.statusLabel ?? r?.status ?? 'Responded'),
        statusVariant:
          String(r?.status ?? '').toLowerCase().includes('overdue') ||
          r?.isOverdue
            ? 'overdue'
            : 'success',
        progress: typeof r?.progress === 'number' ? r.progress : 1,
        caption: String(r?.caption ?? 'Response received'),
      });
    }
    if (rawSla.resolutionTime || rawSla.resolution) {
      const res = rawSla.resolutionTime || rawSla.resolution;
      metrics.push({
        label: 'Resolution time',
        statusLabel: String(res?.statusLabel ?? res?.status ?? 'In progress'),
        statusVariant:
          String(res?.status ?? '').toLowerCase().includes('overdue') ||
          res?.isOverdue
            ? 'overdue'
            : 'success',
        progress: typeof res?.progress === 'number' ? res.progress : 0.6,
        caption: String(res?.caption ?? ''),
      });
    }
    return metrics;
  }

  return [];
};

const mapTimeline = (rawTimeline: any): ComplaintTimelineStep[] => {
  if (!Array.isArray(rawTimeline)) return [];
  return rawTimeline.map((step, index) => ({
    step: Number(step?.step ?? index + 1),
    title: String(step?.title ?? step?.status ?? step?.action ?? `Step ${index + 1}`),
    timestamp: String(
      step?.timestamp ?? step?.createdAt ?? step?.created_at ?? step?.date ?? '',
    ),
    actor: String(
      step?.actor ?? step?.user?.name ?? step?.updatedBy ?? step?.by ?? 'System',
    ),
  }));
};

const mapComments = (rawComments: any): ComplaintCommentItem[] => {
  if (!Array.isArray(rawComments)) return [];
  return rawComments.map((comment, index) => ({
    id: String(comment?.id ?? `c-${index}`),
    type:
      String(comment?.type ?? comment?.visibility ?? '').toLowerCase() ===
      'resident'
        ? 'resident'
        : 'internal',
    author: String(
      comment?.author ?? comment?.user?.name ?? comment?.createdBy ?? 'Staff',
    ),
    timestamp: String(
      comment?.timestamp ?? comment?.createdAt ?? comment?.created_at ?? '',
    ),
    message: String(comment?.message ?? comment?.comment ?? comment?.text ?? ''),
  }));
};

export const mapApiComplaintToItem = (raw: any): ComplaintItemData => {
  const id = String(raw?.id ?? raw?._id ?? raw?.complaintId ?? '');
  const rawTicket = raw?.ticketId ?? raw?.ticket_id ?? raw?.ticketNumber ?? raw?.code;
  const ticketId = rawTicket
    ? String(rawTicket).startsWith('#')
      ? String(rawTicket)
      : `#${rawTicket}`
    : id
    ? `#CMP-${id}`
    : '#CMP';

  const statusVariant = normalizeStatusVariant(
    raw?.statusVariant ?? raw?.status_variant ?? raw?.status,
  );
  const statusLabel = formatStatusLabel(
    raw?.statusLabel ?? raw?.status_label ?? raw?.status,
    statusVariant,
  );

  const flat = String(
    raw?.flat ??
      raw?.flatNumber ??
      raw?.flat_number ??
      raw?.unit?.flatNumber ??
      raw?.unitNumber ??
      '-',
  );

  const location = String(
    raw?.location ??
      raw?.tower ??
      raw?.towerName ??
      raw?.block ??
      raw?.unit?.towerName ??
      'Common Area',
  );

  const assignedTo = String(
    raw?.assignedTo?.name ??
      raw?.assignedTo ??
      raw?.assigned_to?.name ??
      raw?.assigned_to ??
      raw?.assignee?.name ??
      'Unassigned',
  );

  const reportedBy = String(
    raw?.reportedBy?.name ??
      raw?.reportedBy ??
      raw?.reported_by?.name ??
      raw?.reported_by ??
      raw?.resident?.name ??
      raw?.user?.name ??
      'Resident',
  );

  const mediaList = Array.isArray(raw?.media)
    ? raw.media
    : Array.isArray(raw?.attachments)
    ? raw.attachments
    : Array.isArray(raw?.images)
    ? raw.images
    : [];

  return {
    id,
    ticketId,
    title: String(raw?.title ?? raw?.subject ?? 'Complaint'),
    category: String(
      raw?.category?.name ?? raw?.category ?? raw?.categoryName ?? 'General',
    ),
    location,
    flat,
    assignedTo,
    statusLabel,
    statusVariant,
    overdueLabel:
      raw?.overdueLabel ??
      raw?.overdue_label ??
      (raw?.isOverdue || statusVariant === 'overdue' ? 'Overdue' : undefined),
    reportedText: String(
      raw?.reportedText ??
        raw?.reported_text ??
        formatRelativeOrDate(raw?.createdAt ?? raw?.created_at),
    ),
    filterCategory: normalizeFilterCategory(raw, statusVariant),
    description: String(raw?.description ?? raw?.details ?? ''),
    reportedBy,
    visibility: String(raw?.visibility ?? (raw?.isPublic === false ? 'Private' : 'Public')),
    upvotes: Number(raw?.upvotes ?? raw?.upvoteCount ?? raw?.votes ?? 0),
    mediaCount:
      typeof raw?.mediaCount === 'number' ? raw.mediaCount : mediaList.length,
    slaMetrics: mapSlaMetrics(raw?.slaMetrics ?? raw?.sla),
    timeline: mapTimeline(raw?.timeline ?? raw?.history ?? raw?.logs),
    comments: mapComments(raw?.comments ?? raw?.notes),
  };
};
