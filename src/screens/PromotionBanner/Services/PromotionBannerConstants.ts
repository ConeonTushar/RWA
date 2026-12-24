export const PROMOTION_BANNER_API_URLS = {
  GET_BANNERS: (societyId: number | string) =>
    `society/${societyId}/get-banners`,
  GET_BANNER_BY_ID: (societyId: number | string, bannerId: number | string) =>
    `society/${societyId}/banners/${bannerId}`,
  CREATE_BANNER: (societyId: number | string) => `society/${societyId}/banners`,
  UPDATE_BANNER: (societyId: number | string, bannerId: number | string) =>
    `society/${societyId}/banners/${bannerId}`,
  DELETE_BANNER: (societyId: number | string, bannerId: number | string) =>
    `society/${societyId}/banners/${bannerId}`,
};
