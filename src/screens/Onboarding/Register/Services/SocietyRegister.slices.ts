import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { DropdownItem } from '../../../../components/elements/CustomDropdown';
import { getData, patchData, postData } from '../../../../services/httpServices';
import { SOCIETY_REGISTER_API_URLS } from './SocietyRegister.constants';
import {
  CreateSocietyPayload,
  DocumentFilePayload,
  SaveSocietyAddressPayload,
  SaveSocietyInfoPayload,
  SocietyAddressData,
  SocietyDetailsData,
  SocietyDocumentsData,
  SocietyInfoData,
  SocietyRegisterState,
  SocietyStructureData,
  UpdateSocietyAddressPayload,
  UpdateSocietyDetailsPayload,
  UpdateSocietyInfoPayload,
  UpdateSocietyPayload,
  UpdateSocietySectorPayload,
  UploadSocietyDocumentsPayload,
} from './SocietyRegister.types';

const initialState: SocietyRegisterState = {
  loading: false,
  fetchingSocietyDetails: false,
  fetchingSocietyAddress: false,
  fetchingSectors: false,
  fetchingSocietyStructure: false,
  fetchingSocietyDocuments: false,
  fetchingSocietyInfo: false,
  submitting: false,
  savingAddress: false,
  savingDetails: false,
  savingInfo: false,
  uploadingDocuments: false,
  error: null,
  societyTypes: [],
  registrationTypes: [],
  registeringAuthorities: [],
  cities: [],
  states: [],
  sectors: [],
  zipcodes: [],
  amenities: [],
  createdSociety: null,
  societyDetails: null,
  societyAddress: null,
  societyStructure: null,
  societyDocuments: null,
  societyInfo: null,
  savedAddress: null,
  savedDetails: null,
  savedInfo: null,
  uploadedDocuments: null,
};

const extractRawList = (result: any): any[] => {
  if (Array.isArray(result)) return result;
  if (Array.isArray(result?.data)) return result.data;
  if (Array.isArray(result?.data?.data?.items)) return result.data.data.items;
  if (Array.isArray(result?.data?.data)) return result.data.data;
  if (Array.isArray(result?.data?.items)) return result.data.items;
  if (Array.isArray(result?.items)) return result.items;
  return [];
};

const normalizeDropdownList = (result: any): DropdownItem[] => {
  const rawList = extractRawList(result);

  return rawList.map((item: any, index: number) => {
    if (typeof item === 'string' || typeof item === 'number') {
      return { id: item, name: String(item) };
    }
    return {
      id:
        item?.id ??
        item?._id ??
        item?.value ??
        item?.code ??
        item?.pincode ??
        item?.zipcode ??
        item?.zipCode ??
        item?.cityName ??
        item?.name ??
        index,
      name:
        item?.name ??
        item?.amenityName ??
        item?.cityName ??
        item?.stateName ??
        item?.title ??
        item?.label ??
        item?.city ??
        item?.state ??
        item?.pincode ??
        item?.zipcode ??
        item?.zipCode ??
        item?.postalCode ??
        String(item?.value ?? item?._id ?? item?.id ?? ''),
    };
  });
};

const normalizeZipcodeList = (result: any): DropdownItem[] => {
  const rawList = extractRawList(result);
  const items: DropdownItem[] = [];

  rawList.forEach((item: any, index: number) => {
    const code =
      typeof item === 'string' || typeof item === 'number'
        ? String(item)
        : String(
            item?.code ??
              item?.pincode ??
              item?.zipcode ??
              item?.zipCode ??
              item?.postalCode ??
              item?.name ??
              '',
          ).trim();

    if (!code) {
      return;
    }

    const id =
      typeof item === 'string' || typeof item === 'number'
        ? item
        : item?.id ?? item?._id ?? item?.value ?? `${code}_${index}`;

    const cityName =
      typeof item === 'object' && item !== null ? item?.cityName : '';
    const areaName =
      typeof item === 'object' && item !== null ? item?.areaName : '';
    const locationParts = [cityName, areaName].filter(
      (part, idx, arr) => Boolean(part) && arr.indexOf(part) === idx,
    );
    const displayName =
      locationParts.length > 0 ? `${code} - ${locationParts.join(', ')}` : code;

    items.push({ id, name: displayName });
  });

  return items;
};

const fetchDropdownEndpoint = async (
  url: string,
  fallbackError: string,
): Promise<DropdownItem[]> => {
  const result: any = await getData({ url });
  if (typeof result === 'string') {
    throw new Error(result);
  }
  if (result?.status === false) {
    throw new Error(result?.message || fallbackError);
  }
  return normalizeDropdownList(result);
};

export const fetchSocietyTypes = createAsyncThunk(
  'societyRegister/fetchSocietyTypes',
  async (_, { rejectWithValue }) => {
    try {
      return await fetchDropdownEndpoint(
        SOCIETY_REGISTER_API_URLS.SOCIETY_TYPES,
        'Failed to fetch society types',
      );
    } catch (error: any) {
      return rejectWithValue(error?.message || 'Failed to fetch society types');
    }
  },
);

export const fetchRegistrationTypes = createAsyncThunk(
  'societyRegister/fetchRegistrationTypes',
  async (_, { rejectWithValue }) => {
    try {
      return await fetchDropdownEndpoint(
        SOCIETY_REGISTER_API_URLS.REGISTRATION_TYPES,
        'Failed to fetch registration types',
      );
    } catch (error: any) {
      return rejectWithValue(
        error?.message || 'Failed to fetch registration types',
      );
    }
  },
);

export const fetchRegisteringAuthorities = createAsyncThunk(
  'societyRegister/fetchRegisteringAuthorities',
  async (_, { rejectWithValue }) => {
    try {
      return await fetchDropdownEndpoint(
        SOCIETY_REGISTER_API_URLS.REGISTERING_AUTHORITIES,
        'Failed to fetch registering authorities',
      );
    } catch (error: any) {
      return rejectWithValue(
        error?.message || 'Failed to fetch registering authorities',
      );
    }
  },
);

export const fetchSocietyBasicsOptions = createAsyncThunk(
  'societyRegister/fetchSocietyBasicsOptions',
  async (_, { dispatch }) => {
    await Promise.all([
      dispatch(fetchSocietyTypes()),
      dispatch(fetchRegistrationTypes()),
      dispatch(fetchRegisteringAuthorities()),
    ]);
  },
);

export const fetchCities = createAsyncThunk(
  'societyRegister/fetchCities',
  async (_, { rejectWithValue }) => {
    try {
      return await fetchDropdownEndpoint(
        SOCIETY_REGISTER_API_URLS.EXTERNAL_CITIES,
        'Failed to fetch cities',
      );
    } catch (error: any) {
      return rejectWithValue(error?.message || 'Failed to fetch cities');
    }
  },
);

export const fetchStates = createAsyncThunk(
  'societyRegister/fetchStates',
  async (_, { rejectWithValue }) => {
    try {
      return await fetchDropdownEndpoint(
        SOCIETY_REGISTER_API_URLS.EXTERNAL_STATES,
        'Failed to fetch states',
      );
    } catch (error: any) {
      return rejectWithValue(error?.message || 'Failed to fetch states');
    }
  },
);

export const fetchZipcodes = createAsyncThunk(
  'societyRegister/fetchZipcodes',
  async (_, { rejectWithValue }) => {
    try {
      const result: any = await getData({
        url: SOCIETY_REGISTER_API_URLS.EXTERNAL_ZIPCODES,
      });
      if (typeof result === 'string') {
        throw new Error(result);
      }
      if (result?.status === false) {
        throw new Error(result?.message || 'Failed to fetch zipcodes');
      }
      return normalizeZipcodeList(result);
    } catch (error: any) {
      return rejectWithValue(error?.message || 'Failed to fetch zipcodes');
    }
  },
);

export const fetchSocietyAddressOptions = createAsyncThunk(
  'societyRegister/fetchSocietyAddressOptions',
  async (_, { dispatch }) => {
    await Promise.all([
      dispatch(fetchCities()),
      dispatch(fetchStates()),
      dispatch(fetchZipcodes()),
    ]);
  },
);

export const fetchSectors = createAsyncThunk(
  'societyRegister/fetchSectors',
  async (
    { cityId, search }: { cityId: number | string; search?: string },
    { rejectWithValue },
  ) => {
    try {
      const result: any = await getData({
        url: SOCIETY_REGISTER_API_URLS.SECTORS,
        params: {
          cityId,
          ...(search ? { search } : {}),
        },
      });
      if (typeof result === 'string') {
        throw new Error(result);
      }
      if (result?.status === false) {
        throw new Error(result?.message || 'Failed to fetch sectors');
      }
      const rawSectors = Array.isArray(result?.data?.sectors)
        ? result.data.sectors
        : extractRawList(result);
      return normalizeDropdownList(rawSectors);
    } catch (error: any) {
      return rejectWithValue(error?.message || 'Failed to fetch sectors');
    }
  },
);

export const fetchAmenities = createAsyncThunk(
  'societyRegister/fetchAmenities',
  async (_, { rejectWithValue }) => {
    try {
      return await fetchDropdownEndpoint(
        SOCIETY_REGISTER_API_URLS.AMENITIES,
        'Failed to fetch amenities',
      );
    } catch (error: any) {
      return rejectWithValue(error?.message || 'Failed to fetch amenities');
    }
  },
);

export const createSociety = createAsyncThunk(
  'societyRegister/createSociety',
  async (payload: CreateSocietyPayload, { rejectWithValue }) => {
    try {
      const body = new FormData();
      body.append('societyName', payload.societyName);
      if (
        payload.sectorId !== null &&
        payload.sectorId !== undefined &&
        !Number.isNaN(Number(payload.sectorId))
      ) {
        body.append('sectorId', String(payload.sectorId));
      }
      if (payload.societyType) {
        body.append('societyType', payload.societyType);
      }
      if (payload.registrationType) {
        body.append('registrationType', payload.registrationType);
      }

      if (payload.registeringAuthority) {
        body.append('registeringAuthority', payload.registeringAuthority);
      }
      if (
        payload.formationYear !== null &&
        payload.formationYear !== undefined &&
        !Number.isNaN(payload.formationYear)
      ) {
        body.append('formationYear', String(payload.formationYear));
      }

      const result: any = await postData({
        url: SOCIETY_REGISTER_API_URLS.CREATE_SOCIETY,
        body,
        customHeaders: {
          'Content-Type': 'multipart/form-data',
        },
        allowCallWithoutToken: false,
      });

      if (typeof result === 'string') {
        return rejectWithValue(result);
      }
      if (result?.status === false || result?.success === false) {
        return rejectWithValue(result?.message || 'Failed to create society');
      }
      return result?.data ?? result;
    } catch (error: any) {
      return rejectWithValue(error?.message || 'Failed to create society');
    }
  },
);

export const updateSociety = createAsyncThunk(
  'societyRegister/updateSociety',
  async (payload: UpdateSocietyPayload, { rejectWithValue }) => {
    try {
      const { societyId, ...fields } = payload;
      const body: Record<string, any> = {
        societyName: fields.societyName,
      };
      if (
        fields.sectorId !== null &&
        fields.sectorId !== undefined &&
        !Number.isNaN(Number(fields.sectorId))
      ) {
        body.sectorId = Number(fields.sectorId);
      }
      if (fields.societyType) {
        body.societyType = fields.societyType;
      }
      if (fields.registrationType) {
        body.registrationType = fields.registrationType;
      }
      if (fields.registeringAuthority) {
        body.registeringAuthority = fields.registeringAuthority;
      }
      if (
        fields.formationYear !== null &&
        fields.formationYear !== undefined &&
        !Number.isNaN(fields.formationYear)
      ) {
        body.formationYear = Number(fields.formationYear);
      }

      const result: any = await patchData({
        url: SOCIETY_REGISTER_API_URLS.UPDATE_SOCIETY(societyId),
        body,
        allowCallWithoutToken: false,
      });

      if (typeof result === 'string') {
        return rejectWithValue(result);
      }
      if (result?.status === false || result?.success === false) {
        return rejectWithValue(result?.message || 'Failed to update society');
      }
      return result?.data
        ? { ...result.data, message: result?.message }
        : result;
    } catch (error: any) {
      return rejectWithValue(error?.message || 'Failed to update society');
    }
  },
);

export const updateSocietySector = createAsyncThunk(
  'societyRegister/updateSocietySector',
  async (payload: UpdateSocietySectorPayload, { rejectWithValue }) => {
    try {
      const { societyId, sectorId, societyName } = payload;
      const body: Record<string, any> = {
        sectorId: Number(sectorId),
      };
      if (societyName) {
        body.societyName = societyName;
      }

      const result: any = await patchData({
        url: SOCIETY_REGISTER_API_URLS.UPDATE_SOCIETY(societyId),
        body,
        allowCallWithoutToken: false,
      });

      if (typeof result === 'string') {
        return rejectWithValue(result);
      }
      if (result?.status === false || result?.success === false) {
        return rejectWithValue(
          result?.message || 'Failed to update society sector',
        );
      }
      return result?.data
        ? { ...result.data, message: result?.message }
        : result;
    } catch (error: any) {
      return rejectWithValue(
        error?.message || 'Failed to update society sector',
      );
    }
  },
);

const buildSocietyAddressBody = (
  addressFields: Omit<SaveSocietyAddressPayload, 'societyId'>,
  stringifyCoords = false,
): Record<string, any> => {
  const body: Record<string, any> = {
    addressLine1: addressFields.addressLine1,
    cityId: addressFields.cityId,
    stateId: addressFields.stateId,
    pincode: addressFields.pincode,
  };

  if (addressFields.addressLine2) {
    body.addressLine2 = addressFields.addressLine2;
  }
  if (addressFields.landmark) {
    body.landmark = addressFields.landmark;
  }
  if (
    addressFields.sectorId !== undefined &&
    addressFields.sectorId !== null
  ) {
    body.sectorId = addressFields.sectorId;
  }
  if (
    addressFields.latitude !== undefined &&
    addressFields.latitude !== null
  ) {
    body.latitude = stringifyCoords
      ? String(addressFields.latitude)
      : addressFields.latitude;
  }
  if (
    addressFields.longitude !== undefined &&
    addressFields.longitude !== null
  ) {
    body.longitude = stringifyCoords
      ? String(addressFields.longitude)
      : addressFields.longitude;
  }

  return body;
};

export const saveSocietyAddress = createAsyncThunk(
  'societyRegister/saveSocietyAddress',
  async (payload: SaveSocietyAddressPayload, { rejectWithValue }) => {
    try {
      const { societyId, ...addressFields } = payload;
      const body = buildSocietyAddressBody(addressFields);

      const result: any = await postData({
        url: SOCIETY_REGISTER_API_URLS.SAVE_SOCIETY_ADDRESS(societyId),
        body,
        allowCallWithoutToken: false,
      });

      if (typeof result === 'string') {
        return rejectWithValue(result);
      }
      if (result?.status === false || result?.success === false) {
        return rejectWithValue(
          result?.message || 'Failed to save society address',
        );
      }
      return result?.data ?? result;
    } catch (error: any) {
      return rejectWithValue(
        error?.message || 'Failed to save society address',
      );
    }
  },
);

export const updateSocietyAddress = createAsyncThunk(
  'societyRegister/updateSocietyAddress',
  async (payload: UpdateSocietyAddressPayload, { rejectWithValue }) => {
    try {
      const { societyId, ...addressFields } = payload;
      const body = buildSocietyAddressBody(addressFields, true);

      const result: any = await patchData({
        url: SOCIETY_REGISTER_API_URLS.UPDATE_SOCIETY_ADDRESS(societyId),
        body,
        allowCallWithoutToken: false,
      });

      if (typeof result === 'string') {
        return rejectWithValue(result);
      }
      if (result?.status === false || result?.success === false) {
        return rejectWithValue(
          result?.message || 'Failed to update society address',
        );
      }
      return result?.data
        ? { ...result.data, message: result?.message }
        : result;
    } catch (error: any) {
      return rejectWithValue(
        error?.message || 'Failed to update society address',
      );
    }
  },
);

export const updateSocietyDetails = createAsyncThunk(
  'societyRegister/updateSocietyDetails',
  async (payload: UpdateSocietyDetailsPayload, { rejectWithValue }) => {
    try {
      const { societyId, ...details } = payload;
      const result: any = await postData({
        url: SOCIETY_REGISTER_API_URLS.UPDATE_SOCIETY_DETAILS(societyId),
        body: {
          isIndependentHouses: details.isIndependentHouses,
          numberOfTowersBlocks: details.numberOfTowersBlocks,
          totalFlatsHouses: details.totalFlatsHouses,
          numberOfGates: details.numberOfGates,
          gates: details.gates,
          amenityIds: details.amenityIds,
        },
        allowCallWithoutToken: false,
      });

      if (typeof result === 'string') {
        return rejectWithValue(result);
      }
      if (result?.status === false || result?.success === false) {
        return rejectWithValue(
          result?.message || 'Failed to update society details',
        );
      }
      return result?.data ?? result;
    } catch (error: any) {
      return rejectWithValue(
        error?.message || 'Failed to update society details',
      );
    }
  },
);

export const patchSocietyDetails = createAsyncThunk(
  'societyRegister/patchSocietyDetails',
  async (payload: UpdateSocietyDetailsPayload, { rejectWithValue }) => {
    try {
      const { societyId, ...details } = payload;
      const result: any = await patchData({
        url: SOCIETY_REGISTER_API_URLS.UPDATE_SOCIETY_DETAILS(societyId),
        body: {
          isIndependentHouses: details.isIndependentHouses,
          numberOfTowersBlocks: details.numberOfTowersBlocks,
          totalFlatsHouses: details.totalFlatsHouses,
          numberOfGates: details.numberOfGates,
          gates: details.gates,
          amenityIds: details.amenityIds,
        },
        allowCallWithoutToken: false,
      });

      if (typeof result === 'string') {
        return rejectWithValue(result);
      }
      if (result?.status === false || result?.success === false) {
        return rejectWithValue(
          result?.message || 'Failed to update society details',
        );
      }
      return result?.data
        ? { ...result.data, message: result?.message }
        : result;
    } catch (error: any) {
      return rejectWithValue(
        error?.message || 'Failed to update society details',
      );
    }
  },
);

const buildSocietyInfoFormData = (
  infoFields: Omit<SaveSocietyInfoPayload, 'societyId'>,
): FormData => {
  const formData = new FormData();
  formData.append('officePhone', infoFields.officePhone);

  if (infoFields.societyEmail) {
    formData.append('societyEmail', infoFields.societyEmail);
  }
  if (infoFields.officeOpenTime) {
    formData.append('officeOpenTime', infoFields.officeOpenTime);
  }
  if (infoFields.officeCloseTime) {
    formData.append('officeCloseTime', infoFields.officeCloseTime);
  }
  if (infoFields.societyImages?.length) {
    infoFields.societyImages.forEach((image, index) => {
      if (!image?.uri) {
        return;
      }
      formData.append('societyImages', {
        uri: image.uri,
        type: image.type || 'image/jpeg',
        name: image.name || `society_image_${index + 1}.jpg`,
      } as any);
    });
  }

  return formData;
};

export const saveSocietyInfo = createAsyncThunk(
  'societyRegister/saveSocietyInfo',
  async (payload: SaveSocietyInfoPayload, { rejectWithValue }) => {
    try {
      const { societyId, ...infoFields } = payload;
      const body = buildSocietyInfoFormData(infoFields);

      const result: any = await postData({
        url: SOCIETY_REGISTER_API_URLS.SAVE_SOCIETY_INFO(societyId),
        body,
        allowCallWithoutToken: false,
      });

      if (typeof result === 'string') {
        return rejectWithValue(result);
      }
      if (result?.status === false || result?.success === false) {
        return rejectWithValue(
          result?.message || 'Failed to save society info',
        );
      }
      return result?.data ?? result;
    } catch (error: any) {
      return rejectWithValue(error?.message || 'Failed to save society info');
    }
  },
);

export const updateSocietyInfo = createAsyncThunk(
  'societyRegister/updateSocietyInfo',
  async (payload: UpdateSocietyInfoPayload, { rejectWithValue }) => {
    try {
      const { societyId, ...infoFields } = payload;
      const body = buildSocietyInfoFormData(infoFields);

      const result: any = await patchData({
        url: SOCIETY_REGISTER_API_URLS.UPDATE_SOCIETY_INFO(societyId),
        body,
        allowCallWithoutToken: false,
      });

      if (typeof result === 'string') {
        return rejectWithValue(result);
      }
      if (result?.status === false || result?.success === false) {
        return rejectWithValue(
          result?.message || 'Failed to update society info',
        );
      }
      return result?.data
        ? { ...result.data, message: result?.message }
        : result;
    } catch (error: any) {
      return rejectWithValue(error?.message || 'Failed to update society info');
    }
  },
);

const appendDocumentFile = (
  formData: FormData,
  fieldName: string,
  file?: DocumentFilePayload,
  fallbackName?: string,
) => {
  if (!file?.uri) {
    return;
  }
  formData.append(fieldName, {
    uri: file.uri,
    type: file.type || 'image/jpeg',
    name: file.name || fallbackName || `${fieldName}.jpg`,
  } as any);
};

export const uploadSocietyDocuments = createAsyncThunk(
  'societyRegister/uploadSocietyDocuments',
  async (payload: UploadSocietyDocumentsPayload, { rejectWithValue }) => {
    try {
      const body = new FormData();
      appendDocumentFile(
        body,
        'registrationCertificate',
        payload.registrationCertificate,
        'registration_certificate.jpg',
      );
      appendDocumentFile(
        body,
        'societyBylaws',
        payload.societyBylaws,
        'society_bylaws.jpg',
      );
      appendDocumentFile(
        body,
        'idProofFront',
        payload.idProofFront,
        'id_proof_front.jpg',
      );
      appendDocumentFile(
        body,
        'idProofBack',
        payload.idProofBack,
        'id_proof_back.jpg',
      );

      const result: any = await postData({
        url: SOCIETY_REGISTER_API_URLS.UPLOAD_SOCIETY_DOCUMENTS(
          payload.societyId,
        ),
        body,
        customHeaders: {
          'Content-Type': 'multipart/form-data',
        },
        allowCallWithoutToken: false,
      });

      if (typeof result === 'string') {
        return rejectWithValue(result);
      }
      if (result?.status === false || result?.success === false) {
        return rejectWithValue(
          result?.message || 'Failed to upload society documents',
        );
      }
      return result?.data ?? result;
    } catch (error: any) {
      return rejectWithValue(
        error?.message || 'Failed to upload society documents',
      );
    }
  },
);

const societyRegisterSlice = createSlice({
  name: 'societyRegister',
  initialState,
  reducers: {
    clearSocietyRegisterError: state => {
      state.error = null;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchSocietyBasicsOptions.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSocietyBasicsOptions.fulfilled, state => {
        state.loading = false;
      })
      .addCase(fetchSocietyBasicsOptions.rejected, (state, action) => {
        state.loading = false;
        state.error =
          (action.payload as string) || 'Failed to load society options';
      })
      .addCase(fetchSocietyTypes.fulfilled, (state, action) => {
        state.societyTypes = action.payload;
      })
      .addCase(fetchSocietyTypes.rejected, (state, action) => {
        state.error = action.payload as string;
      })
      .addCase(fetchRegistrationTypes.fulfilled, (state, action) => {
        state.registrationTypes = action.payload;
      })
      .addCase(fetchRegistrationTypes.rejected, (state, action) => {
        state.error = action.payload as string;
      })
      .addCase(fetchRegisteringAuthorities.fulfilled, (state, action) => {
        state.registeringAuthorities = action.payload;
      })
      .addCase(fetchRegisteringAuthorities.rejected, (state, action) => {
        state.error = action.payload as string;
      })
      .addCase(fetchSocietyAddressOptions.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSocietyAddressOptions.fulfilled, state => {
        state.loading = false;
      })
      .addCase(fetchSocietyAddressOptions.rejected, (state, action) => {
        state.loading = false;
        state.error =
          (action.payload as string) || 'Failed to load address options';
      })
      .addCase(fetchCities.fulfilled, (state, action) => {
        state.cities = action.payload;
      })
      .addCase(fetchCities.rejected, (state, action) => {
        state.error = action.payload as string;
      })
      .addCase(fetchStates.fulfilled, (state, action) => {
        state.states = action.payload;
      })
      .addCase(fetchStates.rejected, (state, action) => {
        state.error = action.payload as string;
      })
      .addCase(fetchZipcodes.fulfilled, (state, action) => {
        state.zipcodes = action.payload;
      })
      .addCase(fetchZipcodes.rejected, (state, action) => {
        state.error = action.payload as string;
      })
      .addCase(fetchSectors.pending, state => {
        state.fetchingSectors = true;
        state.error = null;
      })
      .addCase(fetchSectors.fulfilled, (state, action) => {
        state.fetchingSectors = false;
        state.sectors = action.payload;
      })
      .addCase(fetchSectors.rejected, (state, action) => {
        state.fetchingSectors = false;
        state.sectors = [];
        state.error = action.payload as string;
      })
      .addCase(createSociety.pending, state => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(createSociety.fulfilled, (state, action) => {
        state.submitting = false;
        state.createdSociety = action.payload;
      })
      .addCase(createSociety.rejected, (state, action) => {
        state.submitting = false;
        state.error =
          (action.payload as string) || 'Failed to create society';
      })
      .addCase(updateSociety.pending, state => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(updateSociety.fulfilled, (state, action) => {
        state.submitting = false;
        state.societyDetails = action.payload;
      })
      .addCase(updateSociety.rejected, (state, action) => {
        state.submitting = false;
        state.error =
          (action.payload as string) || 'Failed to update society';
      })
      .addCase(saveSocietyAddress.pending, state => {
        state.savingAddress = true;
        state.error = null;
      })
      .addCase(saveSocietyAddress.fulfilled, (state, action) => {
        state.savingAddress = false;
        state.savedAddress = action.payload;
      })
      .addCase(saveSocietyAddress.rejected, (state, action) => {
        state.savingAddress = false;
        state.error =
          (action.payload as string) || 'Failed to save society address';
      })
      .addCase(updateSocietyAddress.pending, state => {
        state.savingAddress = true;
        state.error = null;
      })
      .addCase(updateSocietyAddress.fulfilled, (state, action) => {
        state.savingAddress = false;
        state.savedAddress = action.payload;
        state.societyAddress = action.payload;
      })
      .addCase(updateSocietyAddress.rejected, (state, action) => {
        state.savingAddress = false;
        state.error =
          (action.payload as string) || 'Failed to update society address';
      })
      .addCase(fetchAmenities.fulfilled, (state, action) => {
        state.amenities = action.payload;
      })
      .addCase(fetchAmenities.rejected, (state, action) => {
        state.error = action.payload as string;
      })
      .addCase(updateSocietyDetails.pending, state => {
        state.savingDetails = true;
        state.error = null;
      })
      .addCase(updateSocietyDetails.fulfilled, (state, action) => {
        state.savingDetails = false;
        state.savedDetails = action.payload;
        state.societyStructure = action.payload;
      })
      .addCase(updateSocietyDetails.rejected, (state, action) => {
        state.savingDetails = false;
        state.error =
          (action.payload as string) || 'Failed to update society details';
      })
      .addCase(patchSocietyDetails.pending, state => {
        state.savingDetails = true;
        state.error = null;
      })
      .addCase(patchSocietyDetails.fulfilled, (state, action) => {
        state.savingDetails = false;
        state.savedDetails = action.payload;
        state.societyStructure = action.payload;
      })
      .addCase(patchSocietyDetails.rejected, (state, action) => {
        state.savingDetails = false;
        state.error =
          (action.payload as string) || 'Failed to update society details';
      })
      .addCase(saveSocietyInfo.pending, state => {
        state.savingInfo = true;
        state.error = null;
      })
      .addCase(saveSocietyInfo.fulfilled, (state, action) => {
        state.savingInfo = false;
        state.savedInfo = action.payload;
      })
      .addCase(saveSocietyInfo.rejected, (state, action) => {
        state.savingInfo = false;
        state.error =
          (action.payload as string) || 'Failed to save society info';
      })
      .addCase(updateSocietyInfo.pending, state => {
        state.savingInfo = true;
        state.error = null;
      })
      .addCase(updateSocietyInfo.fulfilled, (state, action) => {
        state.savingInfo = false;
        state.savedInfo = action.payload;
        state.societyInfo = action.payload;
      })
      .addCase(updateSocietyInfo.rejected, (state, action) => {
        state.savingInfo = false;
        state.error =
          (action.payload as string) || 'Failed to update society info';
      })
      .addCase(uploadSocietyDocuments.pending, state => {
        state.uploadingDocuments = true;
        state.error = null;
      })
      .addCase(uploadSocietyDocuments.fulfilled, (state, action) => {
        state.uploadingDocuments = false;
        state.uploadedDocuments = action.payload;
      })
      .addCase(uploadSocietyDocuments.rejected, (state, action) => {
        state.uploadingDocuments = false;
        state.error =
          (action.payload as string) || 'Failed to upload society documents';
      })
      .addCase(fetchSocietyDetails.pending, state => {
        state.fetchingSocietyDetails = true;
        state.error = null;
      })
      .addCase(fetchSocietyDetails.fulfilled, (state, action) => {
        state.fetchingSocietyDetails = false;
        state.societyDetails = action.payload;
      })
      .addCase(fetchSocietyDetails.rejected, (state, action) => {
        state.fetchingSocietyDetails = false;
        state.error =
          (action.payload as string) || 'Failed to fetch society details';
      })
      .addCase(fetchSocietyAddress.pending, state => {
        state.fetchingSocietyAddress = true;
        state.error = null;
      })
      .addCase(fetchSocietyAddress.fulfilled, (state, action) => {
        state.fetchingSocietyAddress = false;
        state.societyAddress = action.payload;
      })
      .addCase(fetchSocietyAddress.rejected, (state, action) => {
        state.fetchingSocietyAddress = false;
        state.error =
          (action.payload as string) || 'Failed to fetch society address';
      })
      .addCase(fetchSocietyStructure.pending, state => {
        state.fetchingSocietyStructure = true;
        state.error = null;
      })
      .addCase(fetchSocietyStructure.fulfilled, (state, action) => {
        state.fetchingSocietyStructure = false;
        state.societyStructure = action.payload;
      })
      .addCase(fetchSocietyStructure.rejected, (state, action) => {
        state.fetchingSocietyStructure = false;
        state.error =
          (action.payload as string) || 'Failed to fetch society structure';
      })
      .addCase(fetchSocietyDocuments.pending, state => {
        state.fetchingSocietyDocuments = true;
        state.error = null;
      })
      .addCase(fetchSocietyDocuments.fulfilled, (state, action) => {
        state.fetchingSocietyDocuments = false;
        state.societyDocuments = action.payload;
      })
      .addCase(fetchSocietyDocuments.rejected, (state, action) => {
        state.fetchingSocietyDocuments = false;
        state.error =
          (action.payload as string) || 'Failed to fetch society documents';
      })
      .addCase(fetchSocietyInfo.pending, state => {
        state.fetchingSocietyInfo = true;
        state.error = null;
      })
      .addCase(fetchSocietyInfo.fulfilled, (state, action) => {
        state.fetchingSocietyInfo = false;
        state.societyInfo = action.payload;
      })
      .addCase(fetchSocietyInfo.rejected, (state, action) => {
        state.fetchingSocietyInfo = false;
        state.error =
          (action.payload as string) || 'Failed to fetch society info';
      });
  },
});

export const fetchSocietyDetails = createAsyncThunk(
  'societyRegister/fetchSocietyDetails',
  async (societyId: number | string, { rejectWithValue }) => {
    try {
      const result: any = await getData({
        url: SOCIETY_REGISTER_API_URLS.GET_SOCIETY_DETAILS(societyId),
        allowCallWithoutToken: false,
      });

      if (typeof result === 'string') {
        return rejectWithValue(result);
      }
      if (!result?.status) {
        return rejectWithValue(
          result?.message || 'Failed to fetch society details',
        );
      }

      return (result?.data ?? null) as SocietyDetailsData | null;
    } catch (error: any) {
      return rejectWithValue(
        error?.message || 'Failed to fetch society details',
      );
    }
  },
);

export const fetchSocietyAddress = createAsyncThunk(
  'societyRegister/fetchSocietyAddress',
  async (societyId: number | string, { rejectWithValue }) => {
    try {
      const result: any = await getData({
        url: SOCIETY_REGISTER_API_URLS.GET_SOCIETY_ADDRESS(societyId),
        allowCallWithoutToken: false,
      });

      if (typeof result === 'string') {
        return rejectWithValue(result);
      }
      if (!result?.status) {
        return rejectWithValue(
          result?.message || 'Failed to fetch society address',
        );
      }

      return (result?.data ?? null) as SocietyAddressData | null;
    } catch (error: any) {
      return rejectWithValue(
        error?.message || 'Failed to fetch society address',
      );
    }
  },
);

export const fetchSocietyStructure = createAsyncThunk(
  'societyRegister/fetchSocietyStructure',
  async (societyId: number | string, { rejectWithValue }) => {
    try {
      const result: any = await getData({
        url: SOCIETY_REGISTER_API_URLS.GET_SOCIETY_STRUCTURE(societyId),
        allowCallWithoutToken: false,
      });

      if (typeof result === 'string') {
        return rejectWithValue(result);
      }
      if (!result?.status) {
        return rejectWithValue(
          result?.message || 'Failed to fetch society structure',
        );
      }

      return (result?.data ?? null) as SocietyStructureData | null;
    } catch (error: any) {
      return rejectWithValue(
        error?.message || 'Failed to fetch society structure',
      );
    }
  },
);

export const fetchSocietyDocuments = createAsyncThunk(
  'societyRegister/fetchSocietyDocuments',
  async (societyId: number | string, { rejectWithValue }) => {
    try {
      const result: any = await getData({
        url: SOCIETY_REGISTER_API_URLS.GET_SOCIETY_DOCUMENTS(societyId),
        allowCallWithoutToken: false,
      });

      if (typeof result === 'string') {
        return rejectWithValue(result);
      }
      if (!result?.status) {
        return rejectWithValue(
          result?.message || 'Failed to fetch society documents',
        );
      }

      return (result?.data ?? null) as SocietyDocumentsData | null;
    } catch (error: any) {
      return rejectWithValue(
        error?.message || 'Failed to fetch society documents',
      );
    }
  },
);

export const fetchSocietyInfo = createAsyncThunk(
  'societyRegister/fetchSocietyInfo',
  async (societyId: number | string, { rejectWithValue }) => {
    try {
      const result: any = await getData({
        url: SOCIETY_REGISTER_API_URLS.GET_SOCIETY_INFO(societyId),
        allowCallWithoutToken: false,
      });

      if (typeof result === 'string') {
        return rejectWithValue(result);
      }
      if (!result?.status) {
        return rejectWithValue(
          result?.message || 'Failed to fetch society info',
        );
      }

      return (result?.data ?? null) as SocietyInfoData | null;
    } catch (error: any) {
      return rejectWithValue(
        error?.message || 'Failed to fetch society info',
      );
    }
  },
);

export const { clearSocietyRegisterError } = societyRegisterSlice.actions;
export default societyRegisterSlice.reducer;
