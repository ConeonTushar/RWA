import { DropdownItem } from '../../../../components/elements/CustomDropdown';

export interface CreateSocietyPayload {
  societyName: string;
  societyType: string;
  registrationType: string;
  registeringAuthority?: string | null;
  formationYear?: number | null;
}

export interface SaveSocietyAddressPayload {
  societyId: number | string;
  addressLine1: string;
  addressLine2?: string;
  landmark?: string;
  cityId: number;
  stateId: number;
  pincode: string;
  latitude?: number;
  longitude?: number;
}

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
}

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

export interface SocietyRegisterState {
  loading: boolean;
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
  zipcodes: DropdownItem[];
  amenities: DropdownItem[];
  createdSociety: any | null;
  savedAddress: any | null;
  savedDetails: any | null;
  savedInfo: any | null;
  uploadedDocuments: any | null;
}
