import { RootState } from '../../../../stores/Store';

export const selectSocietyTypes = (state: RootState) =>
  state.societyRegister.societyTypes;

export const selectRegistrationTypes = (state: RootState) =>
  state.societyRegister.registrationTypes;

export const selectRegisteringAuthorities = (state: RootState) =>
  state.societyRegister.registeringAuthorities;

export const selectCities = (state: RootState) => state.societyRegister.cities;

export const selectStates = (state: RootState) => state.societyRegister.states;

export const selectZipcodes = (state: RootState) =>
  state.societyRegister.zipcodes;

export const selectAmenities = (state: RootState) =>
  state.societyRegister.amenities;

export const selectSocietyRegisterLoading = (state: RootState) =>
  state.societyRegister.loading;

export const selectCreateSocietyLoading = (state: RootState) =>
  state.societyRegister.submitting;

export const selectCreatedSociety = (state: RootState) =>
  state.societyRegister.createdSociety;

export const selectCreatedSocietyId = (state: RootState) => {
  const society = state.societyRegister.createdSociety;
  return (
    society?.id ??
    society?.societyId ??
    society?.society?.id ??
    society?.data?.id ??
    null
  );
};

export const selectSaveAddressLoading = (state: RootState) =>
  state.societyRegister.savingAddress;

export const selectSavedAddress = (state: RootState) =>
  state.societyRegister.savedAddress;

export const selectSaveDetailsLoading = (state: RootState) =>
  state.societyRegister.savingDetails;

export const selectSavedDetails = (state: RootState) =>
  state.societyRegister.savedDetails;

export const selectSaveInfoLoading = (state: RootState) =>
  state.societyRegister.savingInfo;

export const selectSavedInfo = (state: RootState) =>
  state.societyRegister.savedInfo;

export const selectUploadDocumentsLoading = (state: RootState) =>
  state.societyRegister.uploadingDocuments;

export const selectUploadedDocuments = (state: RootState) =>
  state.societyRegister.uploadedDocuments;

export const selectSocietyRegisterError = (state: RootState) =>
  state.societyRegister.error;
