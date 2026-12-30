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

export interface AssigneeOption {
  id: number;
  name: string;
  department?: string;
}

export interface AssignComplaintPayload {
  complaintId: string | number;
  assignedTo: number | string;
  priority: string;
  dueBy?: string;
  note?: string;
  notifyResident: boolean;
}

export interface UpdateComplaintPayload {
  complaintId: string | number;
  status: string;
  note?: string;
  proofPhotosVideos?: string[];
  cost?: number;
  notifyResident: boolean;
}

export interface AddComplaintNotePayload {
  complaintId: string | number;
  note: string;
}

export interface ComplaintReportPeriod {
  month: number;
  year: number;
  label: string;
}

export interface ComplaintReportSummaryStats {
  totalComplaints: number;
  resolved: number;
  open: number;
  overdue: number;
}

export interface ComplaintReportStatusItem {
  status: string;
  label: string;
  count: number;
}

export interface ComplaintReportCategoryItem {
  category: string;
  count: number;
}

export interface ComplaintReportSlaSummary {
  withinSla: number;
  outsideSla: number;
}

export interface TopOverdueComplaintItem {
  complaintId: number;
  complaintNo: string;
  title: string;
  category: string;
  priority: string;
  status: string;
  dueAt: string;
  overdueDays: number;
}

export interface ComplaintsReportSummaryData {
  reportingPeriod: ComplaintReportPeriod;
  summary: ComplaintReportSummaryStats;
  statusBreakdown: ComplaintReportStatusItem[];
  categoryBreakdown: ComplaintReportCategoryItem[];
  slaSummary: ComplaintReportSlaSummary;
  topOverdueComplaints: TopOverdueComplaintItem[];
}

export interface FetchComplaintsReportSummaryParams {
  month: number;
  year: number;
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
  assignees: AssigneeOption[];
  assigneesLoading: boolean;
  assignLoading: boolean;
  assignError: string | null;
  updateLoading: boolean;
  updateError: string | null;
  closeLoading: boolean;
  closeError: string | null;
  addNoteLoading: boolean;
  addNoteError: string | null;
  reportSummary: ComplaintsReportSummaryData | null;
  reportSummaryLoading: boolean;
  reportSummaryError: string | null;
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
  if (s.includes('open') || s.includes('reopen') || s.includes('new') || s.includes('pending')) {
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
    const formatSlaStatus = (val?: string, fallback?: string) => {
      if (!val) return fallback || 'In progress';
      const normalized = val.toLowerCase().trim();
      if (normalized === 'within_sla') return 'Within SLA';
      return val.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
    };
    const toProgress = (item: any, fallback: number) => {
      if (typeof item?.progress === 'number') {
        return Math.max(0, Math.min(1, item.progress));
      }
      if (typeof item?.percent === 'number') {
        return Math.max(0, Math.min(1, item.percent / 100));
      }
      return fallback;
    };

    if (rawSla.responseTime || rawSla.response) {
      const r = rawSla.responseTime || rawSla.response;
      metrics.push({
        label: String(r?.label ?? 'Response time'),
        statusLabel: formatSlaStatus(r?.statusLabel ?? r?.status, 'Responded'),
        statusVariant:
          String(r?.status ?? '').toLowerCase().includes('overdue') ||
          String(r?.status ?? '').toLowerCase().includes('breach') ||
          r?.isOverdue
            ? 'overdue'
            : 'success',
        progress: toProgress(r, 1),
        caption: String(r?.remainingText ?? r?.caption ?? 'Response received'),
      });
    }
    if (rawSla.resolutionTime || rawSla.resolution) {
      const res = rawSla.resolutionTime || rawSla.resolution;
      metrics.push({
        label: String(res?.label ?? 'Resolution time'),
        statusLabel: formatSlaStatus(
          res?.statusLabel ?? res?.status,
          'In progress',
        ),
        statusVariant:
          String(res?.status ?? '').toLowerCase().includes('overdue') ||
          String(res?.status ?? '').toLowerCase().includes('breach') ||
          res?.isOverdue
            ? 'overdue'
            : 'success',
        progress: toProgress(res, 0.6),
        caption: String(res?.remainingText ?? res?.caption ?? ''),
      });
    }
    return metrics;
  }

  return [];
};

const formatTimestamp = (value?: string): string => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString(undefined, {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const mapTimeline = (rawTimeline: any): ComplaintTimelineStep[] => {
  if (!Array.isArray(rawTimeline)) return [];
  return rawTimeline.map((step, index) => {
    const rawActor =
      step?.actor ??
      step?.user?.name ??
      step?.updatedBy ??
      step?.by;
    const actor = rawActor
      ? String(rawActor)
      : typeof step?.byId === 'number'
      ? `User #${step.byId}`
      : 'System';

    const rawTime =
      step?.timestamp ??
      step?.at ??
      step?.createdAt ??
      step?.created_at ??
      step?.date;

    return {
      step: Number(step?.step ?? index + 1),
      title: String(
        step?.title ??
          step?.note ??
          step?.status ??
          step?.action ??
          `Step ${index + 1}`,
      ),
      timestamp: formatTimestamp(rawTime),
      actor,
    };
  });
};

const mapComments = (
  rawComments: any,
  defaultType: 'internal' | 'resident' = 'internal',
  idPrefix = 'c',
): ComplaintCommentItem[] => {
  if (!Array.isArray(rawComments)) return [];
  return rawComments.map((comment, index) => {
    const createdByObj =
      comment?.createdBy && typeof comment.createdBy === 'object'
        ? comment.createdBy
        : null;
    const rawAuthor =
      comment?.createdByName ??
      comment?.created_by_name ??
      comment?.author ??
      comment?.name ??
      comment?.user?.name ??
      createdByObj?.name ??
      (createdByObj?.id ? `Staff #${createdByObj.id}` : undefined) ??
      (!createdByObj ? comment?.createdBy : undefined) ??
      comment?.by;
    const author =
      typeof rawAuthor === 'number'
        ? `Staff #${rawAuthor}`
        : String(rawAuthor ?? 'Staff');

    const rawType = String(
      comment?.type ?? comment?.visibility ?? '',
    ).toLowerCase();

    return {
      id: `${idPrefix}-${String(comment?.id ?? index)}`,
      type:
        rawType === 'resident' || rawType === 'public'
          ? 'resident'
          : rawType === 'internal'
          ? 'internal'
          : defaultType,
      author,
      timestamp: formatTimestamp(
        comment?.timestamp ??
          comment?.at ??
          comment?.createdAt ??
          comment?.created_at,
      ),
      message: String(
        comment?.message ??
          comment?.note ??
          comment?.comment ??
          comment?.text ??
          '',
      ),
    };
  });
};

export const mapApiComplaintToItem = (raw: any): ComplaintItemData => {
  const info = raw?.info && typeof raw.info === 'object' ? raw.info : {};
  const id = String(raw?.id ?? raw?._id ?? raw?.complaintId ?? '');
  const rawTicket =
    raw?.ticketId ??
    raw?.ticket_id ??
    raw?.ticketNumber ??
    raw?.complaintNo ??
    raw?.code;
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
    info?.flat ??
      raw?.flat ??
      raw?.flatNumber ??
      raw?.flat_number ??
      info?.subLocation ??
      raw?.subLocation ??
      raw?.unit?.flatNumber ??
      raw?.unitNumber ??
      '-',
  );

  const location = String(
    info?.location ??
      raw?.location ??
      raw?.tower ??
      raw?.towerName ??
      raw?.block ??
      raw?.unit?.towerName ??
      'Common Area',
  );

  const assignedObj =
    raw?.assignedTo && typeof raw.assignedTo === 'object'
      ? raw.assignedTo
      : raw?.assigned_to && typeof raw.assigned_to === 'object'
      ? raw.assigned_to
      : raw?.assignee && typeof raw.assignee === 'object'
      ? raw.assignee
      : null;
  const rawAssigned =
    assignedObj?.name ??
    (assignedObj?.id ? `Staff #${assignedObj.id}` : undefined) ??
    (!assignedObj ? raw?.assignedTo ?? raw?.assigned_to : undefined);
  const assignedTo =
    typeof rawAssigned === 'number'
      ? `Staff #${rawAssigned}`
      : String(rawAssigned ?? 'Unassigned');

  const reporterObj =
    info?.reportedBy && typeof info.reportedBy === 'object'
      ? info.reportedBy
      : raw?.reportedBy && typeof raw.reportedBy === 'object'
      ? raw.reportedBy
      : raw?.reported_by && typeof raw.reported_by === 'object'
      ? raw.reported_by
      : null;
  const reporterId = reporterObj?.id ?? raw?.createdBy ?? raw?.sourceRecordId;
  const rawReporter =
    reporterObj?.name ??
    reporterObj?.contactNumber ??
    (!reporterObj ? info?.reportedBy ?? raw?.reportedBy ?? raw?.reported_by : undefined) ??
    raw?.resident?.name ??
    raw?.user?.name;
  const reportedBy = rawReporter
    ? String(rawReporter)
    : typeof reporterId === 'number'
    ? raw?.sourceModule === 'guard_app'
      ? `Guard #${reporterId}`
      : `Resident #${reporterId}`
    : 'Resident';

  const mediaList = Array.isArray(raw?.media)
    ? raw.media
    : Array.isArray(raw?.attachments)
    ? raw.attachments
    : Array.isArray(raw?.images)
    ? raw.images
    : [];
  const attachments = mediaList
    .map((m: any) => (typeof m === 'string' ? m : m?.url ?? m?.uri ?? ''))
    .filter(Boolean);

  const rawVisibility = String(
    info?.visibility ??
      raw?.visibility ??
      (raw?.isPublic === false ? 'Private' : 'Public'),
  );
  const visibility =
    rawVisibility.charAt(0).toUpperCase() + rawVisibility.slice(1);

  return {
    id,
    ticketId,
    title: String(raw?.title ?? raw?.subject ?? 'Complaint'),
    category: String(
      info?.category ??
        raw?.category?.name ??
        raw?.category ??
        raw?.categoryName ??
        'General',
    ),
    location,
    flat,
    assignedTo,
    statusLabel,
    statusVariant,
    overdueLabel:
      raw?.overdueLabel ??
      raw?.overdue_label ??
      (raw?.isEscalated
        ? 'Escalated'
        : raw?.isOverdue || statusVariant === 'overdue'
        ? 'Overdue'
        : undefined),
    reportedText: String(
      raw?.reportedText ??
        raw?.reported_text ??
        formatRelativeOrDate(raw?.createdAt ?? raw?.created_at),
    ),
    filterCategory: normalizeFilterCategory(raw, statusVariant),
    description: String(raw?.description ?? raw?.details ?? ''),
    reportedBy,
    visibility,
    upvotes: Number(
      info?.upvotes ?? raw?.upvotes ?? raw?.upvoteCount ?? raw?.votes ?? 0,
    ),
    mediaCount:
      typeof raw?.mediaCount === 'number' ? raw.mediaCount : mediaList.length,
    attachments,
    availableActions: raw?.availableActions ?? undefined,
    slaMetrics: mapSlaMetrics(raw?.slaMetrics ?? raw?.sla),
    timeline: mapTimeline(
      raw?.timeline ?? raw?.history ?? raw?.logs ?? raw?.progress,
    ),
    comments: [
      ...mapComments(raw?.notes, 'internal', 'note'),
      ...mapComments(raw?.comments, 'internal', 'c'),
    ],
  };
};
