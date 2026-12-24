export type ResidentBannerStatus = 'active' | 'inactive';

export interface PromotionBannerItem {
  id: number | string;
  societyId?: number | string;
  title: string;
  description: string;
  bannerImage?: string | null;
  bannerImageMobile?: string | null;
  redirectUrl?: string | null;
  displayOrder: number;
  status: ResidentBannerStatus;
  startDate?: string | null;
  endDate?: string | null;
  createdAt?: string;
  updatedAt?: string;
}
