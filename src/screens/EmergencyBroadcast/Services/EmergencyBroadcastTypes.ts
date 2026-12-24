export interface BroadcastOptionItem {
  key: string;
  label: string;
}

export interface BroadcastOptionsData {
  broadcastTypes: BroadcastOptionItem[];
  recipients: BroadcastOptionItem[];
}

export interface BroadcastOptionsApiResponse {
  status: boolean;
  statusCode: number;
  message: string;
  data?: BroadcastOptionsData;
}

export interface SendBroadcastPayload {
  broadcastType: string;
  message: string;
  recipients: string;
}

export interface SendBroadcastResponseData {
  broadcastId: number;
  broadcastType: string;
  message: string;
  recipients: string;
  deliveryStatus: string;
}

export interface SendBroadcastApiResponse {
  status: boolean;
  statusCode: number;
  message: string;
  data?: SendBroadcastResponseData;
}

export interface EmergencyBroadcastItem {
  broadcastId: number;
  societyId?: number;
  broadcastType: string;
  message: string;
  recipients: string;
  deliveryStatus: string;
  createdBy?: number;
  createdAt?: string;
}

export interface BroadcastListApiResponse {
  status: boolean;
  statusCode: number;
  message: string;
  data?: {
    total: number;
    broadcasts: EmergencyBroadcastItem[];
  };
}

export interface EmergencyBroadcastState {
  optionsLoading: boolean;
  optionsError: string | null;
  sendLoading: boolean;
  sendError: string | null;
  listLoading: boolean;
  listError: string | null;
  broadcastTypes: BroadcastOptionItem[];
  recipients: BroadcastOptionItem[];
  broadcasts: EmergencyBroadcastItem[];
}
