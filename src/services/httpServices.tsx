import AsyncStorage from '@react-native-async-storage/async-storage';
import axios, { AxiosError } from 'axios';
import { BASE_URL } from '@env';
import { RWA_USER_TOKEN_KEY } from '../utils/constants';
import { showToast } from './helper';

// export const URL = BASE_URL || 'http://172.21.128.67:3000/api/rwa';
// export const URL = 'http://172.21.128.60:9090/api/rwa';
export const URL = 'http://172.21.128.117:3000/api/rwa';
// export const URL = BASE_URL || 'http://172.21.128.125:3000/api/rwa';
export const ROOT_URL = URL.replace(/\/api\/rwa\/?$/, '');
export const SOS_BASE_URL = `${ROOT_URL}/api/sos`;
export const RESIDENT_BASE_URL = `${ROOT_URL}/api/resident`;

interface CustomHeadersProps {
  [key: string]: string | number | null;
}

interface ErrorResponse {
  message?: string;
  status_code?: number;
  statusCode?: number;
}

const getAccessToken = async () => {
  return AsyncStorage.getItem(RWA_USER_TOKEN_KEY);
};

const handleError = async (error: unknown) => {
  const axiosError = error as AxiosError;
  const errorData = axiosError.response?.data as ErrorResponse;

  console.log('API Error -->', {
    url: axiosError.config?.url,
    code: axiosError.code,
    status: axiosError.response?.status,
    message: axiosError.message,
    data: errorData,
  });

  if (errorData?.status_code === 403 || errorData?.statusCode === 403) {
    await AsyncStorage.clear();
    showToast({
      type: 'info',
      title: 'Session expired. Please login again.',
    });
  }

  return errorData?.message || axiosError.message || 'Something went wrong';
};

const buildUrl = (base: string, path?: string) => {
  if (!path) return base;
  if (/^https?:\/\//i.test(path)) return path;
  return `${base.replace(/\/$/, '')}/${path.replace(/^\//, '')}`;
};

const buildHeaders = async (
  customHeaders?: CustomHeadersProps,
  allowCallWithoutToken?: boolean,
) => {
  const token = allowCallWithoutToken ? null : await getAccessToken();

  return {
    accept: 'application/json',
    'Accept-Language': 'en',
    ...(allowCallWithoutToken
      ? {}
      : {
          'x-access-token': token ?? '',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        }),
    ...customHeaders,
  };
};

/* ========================= GET ========================= */
export const getData = async ({
  url,
  customHeaders,
  allowCallWithoutToken,
  params,
}: {
  url?: string;
  customHeaders?: CustomHeadersProps;
  allowCallWithoutToken?: boolean;
  params?: any;
}) => {
  try {
    const finalUrl = buildUrl(URL, url);
    console.log('GET URL -->', finalUrl, url);

    const response = await axios.get(finalUrl, {
      headers: await buildHeaders(customHeaders, allowCallWithoutToken),
      params,
    });

    return response.data;
  } catch (error) {
    console.log(error);
    return handleError(error);
  }
};

/* ========================= POST ========================= */
export const postData = async ({
  url,
  body,
  customHeaders,
  allowCallWithoutToken,
}: {
  url: string;
  body: any;
  customHeaders?: CustomHeadersProps;
  allowCallWithoutToken?: boolean;
}) => {
  try {
    const finalUrl = buildUrl(URL, url);
    console.log('POST URL -->', finalUrl, body);

    const headers = await buildHeaders(customHeaders, allowCallWithoutToken);

    if (body instanceof FormData) {
      const formHeaders: Record<string, string> = {};
      Object.entries(headers).forEach(([key, value]) => {
        if (
          key.toLowerCase() !== 'content-type' &&
          value !== undefined &&
          value !== null
        ) {
          formHeaders[key] = String(value);
        }
      });

      const response = await fetch(finalUrl, {
        method: 'POST',
        headers: formHeaders,
        body,
      });

      const data = await response.json().catch(() => null);
      if (!response.ok) {
        console.log(
          'PATCH FormData Error -->',
          finalUrl,
          response.status,
          data,
        );
        if (response.status === 403 || data?.statusCode === 403) {
          await AsyncStorage.clear();
          showToast({
            type: 'info',
            title: 'Session expired. Please login again.',
          });
        }
        return data?.message || `Request failed with status ${response.status}`;
      }
      return data;
    }

    const response = await axios.post(finalUrl, body, {
      headers,
    });

    return response.data;
  } catch (error) {
    return handleError(error);
  }
};

/* ========================= PUT ========================= */
export const putData = async ({
  url,
  body,
  customHeaders,
  allowCallWithoutToken,
}: {
  url: string;
  body: any;
  customHeaders?: CustomHeadersProps;
  allowCallWithoutToken?: boolean;
}) => {
  try {
    const finalUrl = buildUrl(URL, url);
    console.log('PUT URL -->', finalUrl);

    const response = await axios.put(finalUrl, body, {
      headers: await buildHeaders(customHeaders, allowCallWithoutToken),
    });

    return response.data;
  } catch (error) {
    return handleError(error);
  }
};

/* ========================= PATCH ========================= */
export const patchData = async ({
  url,
  body,
  customHeaders,
  allowCallWithoutToken,
}: {
  url: string;
  body: any;
  customHeaders?: CustomHeadersProps;
  allowCallWithoutToken?: boolean;
}) => {
  try {
    const finalUrl = buildUrl(URL, url);
    console.log('PATCH URL -->', finalUrl);

    const headers = await buildHeaders(customHeaders, allowCallWithoutToken);

    if (body instanceof FormData) {
      const formHeaders: Record<string, string> = {};
      Object.entries(headers).forEach(([key, value]) => {
        if (
          key.toLowerCase() !== 'content-type' &&
          value !== undefined &&
          value !== null
        ) {
          formHeaders[key] = String(value);
        }
      });

      const response = await fetch(finalUrl, {
        method: 'PATCH',
        headers: formHeaders,
        body,
      });

      const data = await response.json().catch(() => null);
      if (!response.ok) {
        console.log(
          'PATCH FormData Error -->',
          finalUrl,
          response.status,
          data,
        );
        if (response.status === 403 || data?.statusCode === 403) {
          await AsyncStorage.clear();
          showToast({
            type: 'info',
            title: 'Session expired. Please login again.',
          });
        }
        return data?.message || `Request failed with status ${response.status}`;
      }
      return data;
    }

    const response = await axios.patch(finalUrl, body, {
      headers,
    });

    return response.data;
  } catch (error) {
    return handleError(error);
  }
};

/* ========================= DELETE ========================= */
export const deleteData = async ({
  url,
  customHeaders,
  allowCallWithoutToken,
}: {
  url: string;
  customHeaders?: CustomHeadersProps;
  allowCallWithoutToken?: boolean;
}) => {
  try {
    const finalUrl = buildUrl(URL, url);
    console.log('DELETE URL -->', finalUrl);

    const response = await axios.delete(finalUrl, {
      headers: await buildHeaders(customHeaders, allowCallWithoutToken),
    });

    return response.data;
  } catch (error) {
    return handleError(error);
  }
};
