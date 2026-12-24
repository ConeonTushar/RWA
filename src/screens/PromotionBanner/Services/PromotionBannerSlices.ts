import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import {
  deleteData,
  getData,
  patchData,
  postData,
} from '../../../services/httpServices';
import { PROMOTION_BANNER_API_URLS } from './PromotionBannerConstants';
import {
  CreateResidentBannerPayload,
  FetchResidentBannersResponse,
  PromotionBannerState,
  ResidentBannerByIdPayload,
  ResidentBannerMutationResponse,
  UpdateResidentBannerPayload,
} from './PromotionBannerTypes';
import { PromotionBannerItem } from '../types';

const initialState: PromotionBannerState = {
  banners: [],
  bannersLoading: false,
  bannersError: null,
  selectedBanner: null,
  bannerDetailLoading: false,
  creatingBanner: false,
  createBannerError: null,
  updatingBanner: false,
  updateBannerError: null,
  deletingBannerId: null,
  deleteBannerError: null,
};

const buildResidentBannerFormData = (
  payload: CreateResidentBannerPayload,
): FormData => {
  const formData = new FormData();
  formData.append('title', payload.title);
  formData.append('description', payload.description);
  if (payload.redirectUrl) {
    formData.append('redirectUrl', payload.redirectUrl);
  }
  formData.append('displayOrder', String(payload.displayOrder));
  formData.append('status', payload.status);
  if (payload.startDate) {
    formData.append('startDate', payload.startDate);
  }
  if (payload.endDate) {
    formData.append('endDate', payload.endDate);
  }

  if (payload.bannerImage?.uri) {
    formData.append('bannerImage', {
      uri: payload.bannerImage.uri,
      name: payload.bannerImage.name || 'banner-desktop.jpg',
      type: payload.bannerImage.type || 'image/jpeg',
    } as any);
  }

  if (payload.bannerImageMobile?.uri) {
    formData.append('bannerImageMobile', {
      uri: payload.bannerImageMobile.uri,
      name: payload.bannerImageMobile.name || 'banner-mobile.jpg',
      type: payload.bannerImageMobile.type || 'image/jpeg',
    } as any);
  }

  return formData;
};

export const fetchResidentBanners = createAsyncThunk<
  PromotionBannerItem[],
  number | string,
  { rejectValue: string }
>('promotionBanner/fetchResidentBanners', async (societyId, { rejectWithValue }) => {
  try {
    const result: any = await getData({
      url: PROMOTION_BANNER_API_URLS.GET_BANNERS(societyId),
      allowCallWithoutToken: false,
    });

    if (typeof result === 'string') {
      return rejectWithValue(result);
    }
    if (result?.status === false || result?.success === false) {
      return rejectWithValue(
        result?.message || 'Failed to fetch resident banners',
      );
    }

    const rawData = (result as FetchResidentBannersResponse)?.data;
    if (Array.isArray(rawData)) {
      return rawData;
    }
    if (rawData && Array.isArray(rawData.banners)) {
      return rawData.banners;
    }
    return [];
  } catch (error: any) {
    return rejectWithValue(
      error?.message || 'Failed to fetch resident banners',
    );
  }
});

export const fetchResidentBannerById = createAsyncThunk<
  PromotionBannerItem,
  ResidentBannerByIdPayload,
  { rejectValue: string }
>(
  'promotionBanner/fetchResidentBannerById',
  async ({ societyId, bannerId }, { rejectWithValue }) => {
    try {
      const result: any = await getData({
        url: PROMOTION_BANNER_API_URLS.GET_BANNER_BY_ID(
          societyId,
          bannerId,
        ),
        allowCallWithoutToken: false,
      });

      if (typeof result === 'string') {
        return rejectWithValue(result);
      }
      if (result?.status === false || result?.success === false) {
        return rejectWithValue(
          result?.message || 'Failed to fetch resident banner',
        );
      }

      const data = (result as ResidentBannerMutationResponse)?.data;
      if (!data) {
        return rejectWithValue('Invalid response from server');
      }
      return data;
    } catch (error: any) {
      return rejectWithValue(
        error?.message || 'Failed to fetch resident banner',
      );
    }
  },
);

export const createResidentBanner = createAsyncThunk<
  PromotionBannerItem,
  CreateResidentBannerPayload,
  { rejectValue: string }
>('promotionBanner/createResidentBanner', async (payload, { rejectWithValue }) => {
  try {
    const result: any = await postData({
      url: PROMOTION_BANNER_API_URLS.CREATE_BANNER(payload.societyId),
      body: buildResidentBannerFormData(payload),
      allowCallWithoutToken: false,
    });

    if (typeof result === 'string') {
      return rejectWithValue(result);
    }
    if (result?.status === false || result?.success === false) {
      return rejectWithValue(
        result?.message || 'Failed to create resident banner',
      );
    }

    const data = (result as ResidentBannerMutationResponse)?.data;
    if (!data) {
      return rejectWithValue('Invalid response from server');
    }
    return data;
  } catch (error: any) {
    return rejectWithValue(
      error?.message || 'Failed to create resident banner',
    );
  }
});

export const updateResidentBanner = createAsyncThunk<
  PromotionBannerItem,
  UpdateResidentBannerPayload,
  { rejectValue: string }
>('promotionBanner/updateResidentBanner', async (payload, { rejectWithValue }) => {
  try {
    const result: any = await patchData({
      url: PROMOTION_BANNER_API_URLS.UPDATE_BANNER(
        payload.societyId,
        payload.bannerId,
      ),
      body: buildResidentBannerFormData(payload),
      allowCallWithoutToken: false,
    });

    if (typeof result === 'string') {
      return rejectWithValue(result);
    }
    if (result?.status === false || result?.success === false) {
      return rejectWithValue(
        result?.message || 'Failed to update resident banner',
      );
    }

    const data = (result as ResidentBannerMutationResponse)?.data;
    if (!data) {
      return rejectWithValue('Invalid response from server');
    }
    return data;
  } catch (error: any) {
    return rejectWithValue(
      error?.message || 'Failed to update resident banner',
    );
  }
});

export const deleteResidentBanner = createAsyncThunk<
  number | string,
  ResidentBannerByIdPayload,
  { rejectValue: string }
>('promotionBanner/deleteResidentBanner', async (payload, { rejectWithValue }) => {
  try {
    const result: any = await deleteData({
      url: PROMOTION_BANNER_API_URLS.DELETE_BANNER(
        payload.societyId,
        payload.bannerId,
      ),
      allowCallWithoutToken: false,
    });

    if (typeof result === 'string') {
      return rejectWithValue(result);
    }
    if (result?.status === false || result?.success === false) {
      return rejectWithValue(
        result?.message || 'Failed to delete resident banner',
      );
    }

    return result?.data?.id ?? payload.bannerId;
  } catch (error: any) {
    return rejectWithValue(
      error?.message || 'Failed to delete resident banner',
    );
  }
});

const promotionBannerSlice = createSlice({
  name: 'promotionBanner',
  initialState,
  reducers: {
    clearSelectedBanner: state => {
      state.selectedBanner = null;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchResidentBanners.pending, state => {
        state.bannersLoading = true;
        state.bannersError = null;
      })
      .addCase(fetchResidentBanners.fulfilled, (state, action) => {
        state.bannersLoading = false;
        state.banners = action.payload;
      })
      .addCase(fetchResidentBanners.rejected, (state, action) => {
        state.bannersLoading = false;
        state.bannersError =
          action.payload ||
          action.error.message ||
          'Failed to fetch resident banners';
      })
      .addCase(fetchResidentBannerById.pending, state => {
        state.bannerDetailLoading = true;
      })
      .addCase(fetchResidentBannerById.fulfilled, (state, action) => {
        state.bannerDetailLoading = false;
        state.selectedBanner = action.payload;
      })
      .addCase(fetchResidentBannerById.rejected, state => {
        state.bannerDetailLoading = false;
      })
      .addCase(createResidentBanner.pending, state => {
        state.creatingBanner = true;
        state.createBannerError = null;
      })
      .addCase(createResidentBanner.fulfilled, (state, action) => {
        state.creatingBanner = false;
        state.banners = [action.payload, ...state.banners];
      })
      .addCase(createResidentBanner.rejected, (state, action) => {
        state.creatingBanner = false;
        state.createBannerError =
          action.payload ||
          action.error.message ||
          'Failed to create resident banner';
      })
      .addCase(updateResidentBanner.pending, state => {
        state.updatingBanner = true;
        state.updateBannerError = null;
      })
      .addCase(updateResidentBanner.fulfilled, (state, action) => {
        state.updatingBanner = false;
        state.banners = state.banners.map(item =>
          String(item.id) === String(action.payload.id)
            ? action.payload
            : item,
        );
      })
      .addCase(updateResidentBanner.rejected, (state, action) => {
        state.updatingBanner = false;
        state.updateBannerError =
          action.payload ||
          action.error.message ||
          'Failed to update resident banner';
      })
      .addCase(deleteResidentBanner.pending, (state, action) => {
        state.deletingBannerId = action.meta.arg.bannerId;
        state.deleteBannerError = null;
      })
      .addCase(deleteResidentBanner.fulfilled, (state, action) => {
        state.deletingBannerId = null;
        state.banners = state.banners.filter(
          item => String(item.id) !== String(action.payload),
        );
      })
      .addCase(deleteResidentBanner.rejected, (state, action) => {
        state.deletingBannerId = null;
        state.deleteBannerError =
          action.payload ||
          action.error.message ||
          'Failed to delete resident banner';
      });
  },
});

export const { clearSelectedBanner } = promotionBannerSlice.actions;
export default promotionBannerSlice.reducer;
