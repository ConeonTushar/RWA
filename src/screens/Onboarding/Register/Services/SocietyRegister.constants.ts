export const SOCIETY_REGISTER_API_URLS = {
  SOCIETY_TYPES: 'society-types',
  REGISTRATION_TYPES: 'registration-types',
  REGISTERING_AUTHORITIES: 'registering-authorities',
  CREATE_SOCIETY: 'society',
  UPDATE_SOCIETY: (societyId: number | string) =>
    `society?societyId=${societyId}`,
  GET_SOCIETY_DETAILS: (societyId: number | string) => `society/${societyId}`,
  SAVE_SOCIETY_ADDRESS: (societyId: number | string) =>
    `society/${societyId}/address`,
  UPDATE_SOCIETY_ADDRESS: (societyId: number | string) =>
    `society/${societyId}/address`,
  GET_SOCIETY_ADDRESS: (societyId: number | string) =>
    `society/${societyId}/address`,
  EXTERNAL_CITIES: 'external/cities',
  EXTERNAL_STATES: 'external/states',
  EXTERNAL_ZIPCODES: 'external/zipcodes',
  SECTORS: 'sectors',
  AMENITIES: 'external/amenities',
  UPDATE_SOCIETY_DETAILS: (societyId: number | string) =>
    `society/${societyId}/details`,
  GET_SOCIETY_STRUCTURE: (societyId: number | string) =>
    `society/${societyId}/details`,
  SAVE_SOCIETY_INFO: (societyId: number | string) =>
    `society/${societyId}/info`,
  UPDATE_SOCIETY_INFO: (societyId: number | string) =>
    `society/${societyId}/info`,
  GET_SOCIETY_INFO: (societyId: number | string) =>
    `society/${societyId}/info`,
  UPLOAD_SOCIETY_DOCUMENTS: (societyId: number | string) =>
    `society/${societyId}/documents`,
  GET_SOCIETY_DOCUMENTS: (societyId: number | string) =>
    `society/${societyId}/documents`,
};
