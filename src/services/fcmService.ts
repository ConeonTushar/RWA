import { Platform } from 'react-native';

/**
 * Safely retrieves the device's FCM token without throwing if Firebase
 * native modules are not yet linked, unconfigured, or permissions are denied.
 */
export const getFcmToken = async (): Promise<string> => {
  try {
    const messagingModule =
      require('@react-native-firebase/messaging') as typeof import('@react-native-firebase/messaging');
    const {
      getMessaging,
      getToken,
      isDeviceRegisteredForRemoteMessages,
      registerDeviceForRemoteMessages,
      requestPermission,
    } = messagingModule;

    const messaging = getMessaging();

    if (Platform.OS === 'ios') {
      if (!isDeviceRegisteredForRemoteMessages(messaging)) {
        await registerDeviceForRemoteMessages(messaging);
      }
      await requestPermission(messaging);
    }

    const token = await getToken(messaging);
    return token || '';
  } catch (error) {
    console.warn('[FCM] Failed to get FCM token:', error);
    return '';
  }
};
