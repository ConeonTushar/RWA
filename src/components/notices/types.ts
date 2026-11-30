export type NoticeStatus = 'published' | 'scheduled' | 'drafts' | 'waiting_approval';

export type NoticeCategory =
  | 'General'
  | 'Maintenance'
  | 'Event'
  | 'Meeting'
  | 'Emergency';

export type NoticeAudienceOption =
  | 'All residents'
  | 'Owners'
  | 'Tenants'
  | 'Specific towers'
  | 'Guards'
  | 'Vendors';

export interface NoticeFilterTabItem {
  id: NoticeStatus;
  label: string;
}

export interface NoticeAttachment {
  id: string;
  name: string;
  sizeLabel: string;
}

export interface NoticeItemData {
  id: string;
  title: string;
  message: string;
  category: NoticeCategory;
  audience: string;
  dateLabel: string;
  readsCount: number;
  status: NoticeStatus;
  attachments?: NoticeAttachment[];
}
