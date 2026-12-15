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

export interface EmergencyBroadcastState {
  optionsLoading: boolean;
  optionsError: string | null;
  sendLoading: boolean;
  sendError: string | null;
  broadcastTypes: BroadcastOptionItem[];
  recipients: BroadcastOptionItem[];
}
