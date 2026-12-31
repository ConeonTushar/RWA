import { DropdownItem } from '../../../../components/elements/CustomDropdown';

export interface CreateSocietyPayload {
  societyName: string;
  sectorId?: number | null;
  societyType?: string | null;
  registrationType?: string | null;
  registeringAuthority?: string | null;
  formationYear?: number | null;
}

export interface UpdateSocietyPayload extends CreateSocietyPayload {
  societyId: number | string;
}

export interface UpdateSocietySectorPayload {
  societyId: number | string;
  sectorId: number;
  societyName?: string;
}

export interface SaveSocietyAddressPayload {
  societyId: number | string;
  addressLine1: string;
  addressLine2?: string;
  landmark?: string;
  cityId: number;
  stateId: number;
  sectorId?: number;
  pincode: string;
  latitude?: number | string;
  longitude?: number | string;
}

export type UpdateSocietyAddressPayload = SaveSocietyAddressPayload;

export interface SocietyGatePayload {
  gateName: string;
  isMainGate: boolean;
}

export interface UpdateSocietyDetailsPayload {
  societyId: number | string;
  isIndependentHouses: boolean;
  numberOfTowersBlocks: number;
  totalFlatsHouses: number;
  numberOfGates: number;
  gates: SocietyGatePayload[];
  amenityIds: number[];
}

export interface SaveSocietyInfoPayload {
  societyId: number | string;
  officePhone: string;
  societyEmail?: string;
  officeOpenTime?: string;
  officeCloseTime?: string;
  societyImages?: DocumentFilePayload[];
}

export type UpdateSocietyInfoPayload = SaveSocietyInfoPayload;

export interface DocumentFilePayload {
  uri: string;
  type?: string;
  name?: string;
}

export interface UploadSocietyDocumentsPayload {
  societyId: number | string;
  registrationCertificate?: DocumentFilePayload;
  societyBylaws?: DocumentFilePayload;
  idProofFront?: DocumentFilePayload;
  idProofBack?: DocumentFilePayload;
}

export interface SocietyDetailsData {
  id?: number;
  societyId?: number;
  societyName: string;
  sectorId?: number | null;
  societyType: string;
  societyTypeId?: number;
  societyTypeLabel?: string | null;
  registrationType: string;
  registrationTypeId?: number;
  registrationTypeLabel?: string | null;
  registeringAuthority: string | null;
  registeringAuthorityId?: number;
  registeringAuthorityLabel?: string | null;
  formationYear: number | null;
  isVerified: boolean | number;
}

export interface SocietyAddressData {
  id?: number;
  societyId: number;
  addressLine1: string;
  addressLine2?: string | null;
  landmark?: string | null;
  stateId?: number;
  cityId?: number;
  sectorId?: number | null;
  state?: string;
  city?: string;
  sector?: string | null;
  stateName?: string;
  cityName?: string;
  country?: string;
  pincode: string;
  latitude?: string | number | null;
  longitude?: string | number | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface SocietyStructureData {
  id?: number;
  societyId?: number;
  isIndependentHouses?: boolean | number;
  numberOfTowersBlocks?: number;
  totalFlatsHouses?: number;
  numberOfGates?: number;
  gates?: Array<
    string | { id?: number; gateName?: string; name?: string; isMainGate?: boolean }
  >;
  amenityIds?: number[];
  amenities?: Array<
    number | { id: number; name?: string; amenityName?: string }
  >;
}

export interface SocietyDocumentsData {
  id?: number;
  societyId?: number;
  registrationCertificate?: string | null;
  societyBylaws?: string | null;
  idProofFront?: string | null;
  idProofBack?: string | null;
  uploadedBy?: number;
  verificationStatus?: string;
  rejectionReason?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface SocietyInfoData {
  id?: number;
  societyId?: number;
  officePhone?: string | null;
  officeEmail?: string | null;
  societyEmail?: string | null;
  website?: string | null;
  maintenanceContact?: string | null;
  officeOpenTime?: string | null;
  officeCloseTime?: string | null;
  images?: string[] | null;
  societyImages?: string[] | null;
}

export interface SocietyRegisterState {
  loading: boolean;
  fetchingSocietyDetails: boolean;
  fetchingSocietyAddress: boolean;
  fetchingSectors: boolean;
  fetchingSocietyStructure: boolean;
  fetchingSocietyDocuments: boolean;
  fetchingSocietyInfo: boolean;
  submitting: boolean;
  savingAddress: boolean;
  savingDetails: boolean;
  savingInfo: boolean;
  uploadingDocuments: boolean;
  error: string | null;
  societyTypes: DropdownItem[];
  registrationTypes: DropdownItem[];
  registeringAuthorities: DropdownItem[];
  cities: DropdownItem[];
  states: DropdownItem[];
  sectors: DropdownItem[];
  zipcodes: DropdownItem[];
  amenities: DropdownItem[];
  createdSociety: any | null;
  societyDetails: SocietyDetailsData | null;
  societyAddress: SocietyAddressData | null;
  societyStructure: SocietyStructureData | null;
  societyDocuments: SocietyDocumentsData | null;
  societyInfo: SocietyInfoData | null;
  savedAddress: any | null;
  savedDetails: any | null;
  savedInfo: any | null;
  uploadedDocuments: any | null;
}
