import { PickedImage } from '../../../utils/ImagePickerModal';
import { PromotionBannerItem, ResidentBannerStatus } from '../types';

export interface CreateResidentBannerPayload {
  societyId: number | string;
  title: string;
  description: string;
  bannerImage?: PickedImage | null;
  bannerImageMobile?: PickedImage | null;
  redirectUrl?: string;
  displayOrder: number;
  status: ResidentBannerStatus;
  startDate?: string;
  endDate?: string;
}

export interface UpdateResidentBannerPayload extends CreateResidentBannerPayload {
  bannerId: number | string;
}

export interface ResidentBannerByIdPayload {
  societyId: number | string;
  bannerId: number | string;
}

export interface ResidentBannerMutationResponse {
  status: boolean;
  statusCode: number;
  message: string;
  data: PromotionBannerItem;
}

export interface FetchResidentBannersResponse {
  status?: boolean;
  statusCode?: number;
  message?: string;
  data?: PromotionBannerItem[] | { banners?: PromotionBannerItem[] };
}

export interface PromotionBannerState {
  banners: PromotionBannerItem[];
  bannersLoading: boolean;
  bannersError: string | null;
  selectedBanner: PromotionBannerItem | null;
  bannerDetailLoading: boolean;
  creatingBanner: boolean;
  createBannerError: string | null;
  updatingBanner: boolean;
  updateBannerError: string | null;
  deletingBannerId: number | string | null;
  deleteBannerError: string | null;
}
