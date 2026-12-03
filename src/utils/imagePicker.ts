import { PermissionsAndroid, Platform } from 'react-native';
import {
  CameraOptions,
  ImageLibraryOptions,
  ImagePickerResponse,
  launchCamera,
  launchImageLibrary,
} from 'react-native-image-picker';
import { showToast } from '../services/helper';

export interface PickedImage {
  uri: string;
  type?: string;
  name?: string;
}

const DEFAULT_IMAGE_OPTIONS = {
  mediaType: 'photo' as const,
  quality: 0.8 as const,
  maxWidth: 1024,
  maxHeight: 1024,
};

const parseImagePickerResponse = (
  response: ImagePickerResponse,
): PickedImage | null => {
  if (response.didCancel) {
    return null;
  }

  if (response.errorCode) {
    showToast({
      type: 'error',
      title: response.errorMessage || 'Failed to pick image',
    });
    return null;
  }

  const asset = response.assets?.[0];
  if (!asset?.uri) {
    return null;
  }

  return {
    uri: asset.uri,
    type: asset.type || 'image/jpeg',
    name: asset.fileName || 'profile.jpg',
  };
};

export const requestCameraPermission = async (): Promise<boolean> => {
  if (Platform.OS !== 'android') {
    return true;
  }

  const granted = await PermissionsAndroid.request(
    PermissionsAndroid.PERMISSIONS.CAMERA,
    {
      title: 'Camera Permission',
      message: 'RWA needs access to your camera to take a photo.',
      buttonPositive: 'Allow',
      buttonNegative: 'Cancel',
    },
  );

  return granted === PermissionsAndroid.RESULTS.GRANTED;
};

export const pickImageFromCamera = async (
  options?: Partial<CameraOptions>,
): Promise<PickedImage | null> => {
  const hasPermission = await requestCameraPermission();
  if (!hasPermission) {
    showToast({
      type: 'error',
      title: 'Camera permission is required to take a photo',
    });
    return null;
  }

  const response = await launchCamera({
    ...DEFAULT_IMAGE_OPTIONS,
    cameraType: 'front',
    ...options,
  });

  return parseImagePickerResponse(response);
};

export const pickImageFromGallery = async (
  options?: Partial<ImageLibraryOptions>,
): Promise<PickedImage | null> => {
  const response = await launchImageLibrary({
    ...DEFAULT_IMAGE_OPTIONS,
    selectionLimit: 1,
    ...options,
  });

  return parseImagePickerResponse(response);
};
