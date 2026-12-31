import {
  AppState,
  DeviceEventEmitter,
  NativeModules,
  PermissionsAndroid,
  Platform,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Toast from 'react-native-toast-message';
import type { RemoteMessage } from '@react-native-firebase/messaging';
import { navigationRef } from '../navigations/types';
import {
  INCIDENT_DETAIL_SCREEN,
  NOTIFICATIONS_SCREEN,
  SOS_MONITOR_SCREEN,
  VENDOR_REQUEST_DETAIL_SCREEN,
} from '../navigations/url';

type MessagingModule = typeof import('@react-native-firebase/messaging');
type NotificationOverlayListener = (remoteMessage: RemoteMessage) => void;
type NotificationOverlayDismissListener = (remoteMessage?: RemoteMessage) => void;

const PENDING_BG_NOTIFICATION_KEY = '@rwa_pending_bg_notification';

let isBackgroundHandlerRegistered = false;
let pendingNavigationNotification: RemoteMessage | null = null;
let pendingOverlayNotification: RemoteMessage | null = null;
let lastDisplayedMessageId: string | null = null;
let hasCheckedInitialNotification = false;
const overlayListeners = new Set<NotificationOverlayListener>();
const overlayDismissListeners = new Set<NotificationOverlayDismissListener>();

export const subscribeToNotificationModalDismiss = (
  listener: NotificationOverlayDismissListener,
): (() => void) => {
  overlayDismissListeners.add(listener);
  return () => {
    overlayDismissListeners.delete(listener);
  };
};

export const dismissNotificationModal = (
  remoteMessage?: RemoteMessage,
): void => {
  pendingOverlayNotification = null;
  AsyncStorage.removeItem(PENDING_BG_NOTIFICATION_KEY).catch(() => {});
  overlayDismissListeners.forEach(listener => {
    try {
      listener(remoteMessage);
    } catch (error) {
      console.warn('[FCM] Overlay dismiss listener error:', error);
    }
  });
};

export const subscribeToForegroundNotification = (
  listener: NotificationOverlayListener,
): (() => void) => {
  overlayListeners.add(listener);

  if (pendingOverlayNotification) {
    const queued = pendingOverlayNotification;
    pendingOverlayNotification = null;
    try {
      listener(queued);
    } catch (error) {
      console.warn('[FCM] Overlay listener error:', error);
    }
  }

  return () => {
    overlayListeners.delete(listener);
  };
};

const getMessagingModule = (): MessagingModule | null => {
  try {
    return require('@react-native-firebase/messaging') as MessagingModule;
  } catch (error) {
    console.warn('[FCM] Messaging module unavailable:', error);
    return null;
  }
};

/**
 * Requests notification permissions on iOS and Android 13+ (API 33+).
 */
export const requestNotificationPermission = async (): Promise<boolean> => {
  try {
    if (Platform.OS === 'android') {
      if (Platform.Version >= 33) {
        const result = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
        );
        return result === PermissionsAndroid.RESULTS.GRANTED;
      }
      return true;
    }

    const messagingModule = getMessagingModule();
    if (!messagingModule) {
      return false;
    }

    const {
      AuthorizationStatus,
      getMessaging,
      isDeviceRegisteredForRemoteMessages,
      registerDeviceForRemoteMessages,
      requestPermission,
    } = messagingModule;

    const messaging = getMessaging();
    if (!isDeviceRegisteredForRemoteMessages(messaging)) {
      await registerDeviceForRemoteMessages(messaging);
    }

    const authStatus = await requestPermission(messaging);
    return (
      authStatus === AuthorizationStatus.AUTHORIZED ||
      authStatus === AuthorizationStatus.PROVISIONAL
    );
  } catch (error) {
    console.warn('[FCM] Failed to request notification permission:', error);
    return false;
  }
};

/**
 * Safely retrieves the device's FCM token without throwing if Firebase
 * native modules are not yet linked, unconfigured, or permissions are denied.
 */
export const getFcmToken = async (): Promise<string> => {
  try {
    const messagingModule = getMessagingModule();
    if (!messagingModule) {
      return '';
    }

    const { getMessaging, getToken } = messagingModule;
    await requestNotificationPermission();

    const messaging = getMessaging();
    const token = await getToken(messaging);
    return token || '';
  } catch (error) {
    console.warn('[FCM] Failed to get FCM token:', error);
    return '';
  }
};

const toNonEmptyString = (value: unknown): string =>
  typeof value === 'string' && value.trim().length > 0 ? value.trim() : '';

/**
 * Extracts title and body from either `notification` or `data` payload sent by BE.
 */
export const extractNotificationContent = (
  remoteMessage: RemoteMessage,
): { title: string; body: string; hasContent: boolean } => {
  const data = remoteMessage?.data ?? {};
  const explicitTitle =
    toNonEmptyString(remoteMessage?.notification?.title) ||
    toNonEmptyString(data.title) ||
    toNonEmptyString(data.subject);

  const title = explicitTitle || 'New Notification';

  let body =
    toNonEmptyString(remoteMessage?.notification?.body) ||
    toNonEmptyString(data.body) ||
    toNonEmptyString(data.message) ||
    toNonEmptyString(data.description) ||
    toNonEmptyString(data.alert);

  const hasDataKeys = Object.keys(data).length > 0;
  if (!body && hasDataKeys) {
    try {
      body = JSON.stringify(data);
    } catch {
      body = '';
    }
  }

  return {
    title,
    body,
    hasContent: Boolean(explicitTitle || body),
  };
};

/**
 * Navigates to the notifications screen once NavigationContainer is ready.
 * Queues the notification if called during cold start before NavigationContainer mounts.
 */
const isSosNotification = (remoteMessage?: RemoteMessage | null): boolean => {
  const type = remoteMessage?.data?.type;
  return typeof type === 'string' && type.trim().toLowerCase() === 'sos';
};

const isSosCancelNotification = (
  remoteMessage?: RemoteMessage | null,
): boolean => {
  const type = remoteMessage?.data?.type;
  return typeof type === 'string' && type.trim().toLowerCase() === 'cancel';
};

const getVendorRequestMerchantId = (
  data: Record<string, unknown>,
): string | number | undefined => {
  const rawType = toNonEmptyString(data.type).toLowerCase();
  const rawScreen = toNonEmptyString(data.screen);
  const rawDeepLink =
    toNonEmptyString(data.deepLink) ||
    toNonEmptyString(data.deeplink) ||
    toNonEmptyString(data.url);

  const deepLinkMatch = rawDeepLink.match(
    /(?:vendor-request|VendorRequestDetailScreen)\/([^/?#]+)/i,
  );
  if (deepLinkMatch?.[1]) {
    return decodeURIComponent(deepLinkMatch[1]);
  }

  const isVendorNotification =
    rawType.includes('vendor') ||
    rawScreen === VENDOR_REQUEST_DETAIL_SCREEN ||
    rawDeepLink.includes(VENDOR_REQUEST_DETAIL_SCREEN) ||
    rawDeepLink.includes('vendor-request');

  if (!isVendorNotification) {
    return undefined;
  }

  const candidate =
    data.merchantId ??
    data.vendorId ??
    data.requestId ??
    data.targetId ??
    data.id;

  if (typeof candidate === 'string' && candidate.trim().length > 0) {
    return candidate.trim().replace(/^vendor-/, '');
  }
  if (typeof candidate === 'number' && !Number.isNaN(candidate)) {
    return candidate;
  }

  return undefined;
};

const getIncidentId = (
  data: Record<string, unknown>,
): string | number | undefined => {
  const rawType = toNonEmptyString(data.type).toLowerCase();
  const rawCategory = toNonEmptyString(data.category).toLowerCase();
  const rawEventType = toNonEmptyString(data.eventType).toLowerCase();
  const rawScreen = toNonEmptyString(data.screen);
  const rawDeepLink =
    toNonEmptyString(data.deepLink) ||
    toNonEmptyString(data.deeplink) ||
    toNonEmptyString(data.url);

  const deepLinkMatch = rawDeepLink.match(
    /(?:incident|IncidentDetailScreen)\/([^/?#]+)/i,
  );
  if (deepLinkMatch?.[1]) {
    return decodeURIComponent(deepLinkMatch[1]);
  }

  const isIncidentNotification =
    rawType.includes('incident') ||
    rawCategory.includes('incident') ||
    rawEventType.includes('incident') ||
    rawScreen === INCIDENT_DETAIL_SCREEN ||
    rawDeepLink.includes(INCIDENT_DETAIL_SCREEN) ||
    rawDeepLink.includes('incident') ||
    data.incidentId !== undefined;

  if (!isIncidentNotification) {
    return undefined;
  }

  const candidate = data.incidentId ?? data.targetId ?? data.id;
  if (typeof candidate === 'string' && candidate.trim().length > 0) {
    return candidate.trim();
  }
  if (typeof candidate === 'number' && !Number.isNaN(candidate)) {
    return candidate;
  }

  return undefined;
};

export const navigateToNotificationTarget = (
  remoteMessage?: RemoteMessage | null,
): void => {
  if (!remoteMessage) {
    return;
  }

  try {
    if (navigationRef.current?.isReady?.()) {
      pendingNavigationNotification = null;
      const data = (remoteMessage.data ?? {}) as Record<string, unknown>;
      const alertId =
        typeof data.sosId === 'string' || typeof data.sosId === 'number'
          ? data.sosId
          : undefined;

      if (isSosNotification(remoteMessage) || alertId !== undefined) {
        navigationRef.current.navigate(
          SOS_MONITOR_SCREEN,
          alertId !== undefined ? { alertId } : undefined,
        );
        return;
      }

      const merchantId = getVendorRequestMerchantId(data);
      if (merchantId !== undefined) {
        navigationRef.current.navigate(VENDOR_REQUEST_DETAIL_SCREEN, {
          merchantId,
          item: {
            id: `vendor-${merchantId}`,
            merchantId,
            ...(typeof data.requestId === 'string' ||
            typeof data.requestId === 'number'
              ? { requestId: data.requestId }
              : {}),
          },
        });
        return;
      }

      const incidentId = getIncidentId(data);
      if (incidentId !== undefined) {
        navigationRef.current.navigate(INCIDENT_DETAIL_SCREEN, {
          incidentId,
        });
        return;
      }

      navigationRef.current.navigate(NOTIFICATIONS_SCREEN);
      return;
    }

    pendingNavigationNotification = remoteMessage;
  } catch (error) {
    console.warn('[FCM] Failed to navigate from notification:', error);
  }
};

/**
 * Checks if the app was launched from quit state by tapping a notification.
 * Retries briefly if Android Activity isn't ready yet during early mount.
 */
export const checkInitialNotification = async (
  attempt = 0,
): Promise<void> => {
  if (hasCheckedInitialNotification) {
    return;
  }

  try {
    if (Platform.OS === 'android') {
      const autoLaunchJson =
        await NativeModules.SosSound?.consumeInitialAutoLaunchNotification?.();
      if (typeof autoLaunchJson === 'string' && autoLaunchJson.trim()) {
        hasCheckedInitialNotification = true;
        const parsed = JSON.parse(autoLaunchJson) as RemoteMessage;
        AsyncStorage.removeItem(PENDING_BG_NOTIFICATION_KEY).catch(() => {});
        triggerNotificationModal(parsed);
        return;
      }
    }

    const messagingModule = getMessagingModule();
    if (!messagingModule) {
      return;
    }

    const { getInitialNotification, getMessaging } = messagingModule;
    const messaging = getMessaging();
    const remoteMessage = await getInitialNotification(messaging);

    if (remoteMessage) {
      hasCheckedInitialNotification = true;
      console.log(
        '[FCM] Notification opened from quit state:',
        remoteMessage,
      );
      AsyncStorage.removeItem(PENDING_BG_NOTIFICATION_KEY).catch(() => {});
      triggerNotificationModal(remoteMessage, true);
      return;
    }

    if (attempt < 3) {
      setTimeout(() => {
        checkInitialNotification(attempt + 1).catch(() => {});
      }, 600);
      return;
    }

    hasCheckedInitialNotification = true;
    await consumePendingBackgroundNotification();
  } catch (error) {
    console.warn('[FCM] getInitialNotification failed:', error);
    await consumePendingBackgroundNotification();
  }
};

/**
 * Flushes any queued quit-state notification once NavigationContainer is ready.
 */
export const flushPendingNotification = (): void => {
  checkInitialNotification().catch(() => {});

  if (!pendingNavigationNotification) {
    return;
  }
  const queued = pendingNavigationNotification;
  pendingNavigationNotification = null;
  navigateToNotificationTarget(queued);
};

const showStandardToastNotification = (
  remoteMessage: RemoteMessage,
): void => {
  const { title, body, hasContent } = extractNotificationContent(remoteMessage);
  if (!hasContent) {
    return;
  }

  Toast.show({
    type: 'info',
    text1: title,
    text2: body || undefined,
    position: 'top',
    visibilityTime: 5000,
    topOffset: 50,
    onPress: () => {
      Toast.hide();
      navigateToNotificationTarget(remoteMessage);
    },
  });
};

/**
 * Triggers the NotificationOverlayModal ONLY when data.type === "sos".
 * For all other types (e.g. "acknowledge"), shows a normal toast in foreground
 * or navigates on tap without opening the modal.
 */
export const triggerNotificationModal = (
  remoteMessage?: RemoteMessage | null,
  fromTap = false,
): void => {
  if (!remoteMessage) {
    return;
  }

  const { hasContent } = extractNotificationContent(remoteMessage);
  if (!hasContent) {
    return;
  }

  if (
    remoteMessage.messageId &&
    remoteMessage.messageId === lastDisplayedMessageId
  ) {
    return;
  }
  lastDisplayedMessageId = remoteMessage.messageId ?? null;

  if (isSosCancelNotification(remoteMessage)) {
    dismissNotificationModal(remoteMessage);
    if (fromTap) {
      navigateToNotificationTarget(remoteMessage);
    } else {
      showStandardToastNotification(remoteMessage);
    }
    return;
  }

  if (!isSosNotification(remoteMessage)) {
    if (fromTap) {
      navigateToNotificationTarget(remoteMessage);
    } else {
      showStandardToastNotification(remoteMessage);
    }
    return;
  }

  if (overlayListeners.size > 0) {
    overlayListeners.forEach(listener => {
      try {
        listener(remoteMessage);
      } catch (error) {
        console.warn('[FCM] Overlay listener error:', error);
      }
    });
    return;
  }

  pendingOverlayNotification = remoteMessage;
  showStandardToastNotification(remoteMessage);
};

const consumePendingBackgroundNotification = async (): Promise<void> => {
  try {
    const raw = await AsyncStorage.getItem(PENDING_BG_NOTIFICATION_KEY);
    if (!raw) {
      return;
    }
    await AsyncStorage.removeItem(PENDING_BG_NOTIFICATION_KEY);
    const parsed = JSON.parse(raw) as RemoteMessage;
    triggerNotificationModal(parsed);
  } catch (error) {
    console.warn('[FCM] Failed to read pending background notification:', error);
  }
};

/**
 * Registers the headless background/quit message handler.
 * Must be called at the top level in index.js before AppRegistry.registerComponent.
 */
export const registerBackgroundNotificationHandler = (): void => {
  if (isBackgroundHandlerRegistered) {
    return;
  }

  try {
    const messagingModule = getMessagingModule();
    if (!messagingModule) {
      return;
    }

    const { getMessaging, setBackgroundMessageHandler } = messagingModule;
    const messaging = getMessaging();

    setBackgroundMessageHandler(messaging, async remoteMessage => {
      console.log('[FCM] Background notification received:', remoteMessage);
      try {
        if (remoteMessage && isSosCancelNotification(remoteMessage)) {
          await AsyncStorage.removeItem(PENDING_BG_NOTIFICATION_KEY);
        } else if (remoteMessage && isSosNotification(remoteMessage)) {
          await AsyncStorage.setItem(
            PENDING_BG_NOTIFICATION_KEY,
            JSON.stringify(remoteMessage),
          );
        }
      } catch (error) {
        console.warn('[FCM] Failed to persist background notification:', error);
      }
    });

    isBackgroundHandlerRegistered = true;
  } catch (error) {
    console.warn('[FCM] Failed to register background handler:', error);
  }
};

/**
 * Sets up foreground notification alerts, background/quit tap handlers,
 * and token refresh listener. Returns a cleanup function.
 */
export const setupNotificationListeners = (): (() => void) => {
  const unsubscribers: Array<() => void> = [];

  try {
    const messagingModule = getMessagingModule();
    if (!messagingModule) {
      return () => {};
    }

    const {
      getMessaging,
      onMessage,
      onNotificationOpenedApp,
      onTokenRefresh,
    } = messagingModule;

    const messaging = getMessaging();

    requestNotificationPermission().catch(() => {});

    // Case 1: Foreground notification
    const unsubscribeOnMessage = onMessage(messaging, remoteMessage => {
      console.log('[FCM] Foreground notification received:', remoteMessage);
      triggerNotificationModal(remoteMessage);
    });
    unsubscribers.push(unsubscribeOnMessage);

    // Case 2: Background notification tapped to open app
    const unsubscribeOnOpened = onNotificationOpenedApp(
      messaging,
      remoteMessage => {
        console.log(
          '[FCM] Notification opened from background:',
          remoteMessage,
        );
        AsyncStorage.removeItem(PENDING_BG_NOTIFICATION_KEY).catch(() => {});
        triggerNotificationModal(remoteMessage, true);
      },
    );
    unsubscribers.push(unsubscribeOnOpened);

    const unsubscribeTokenRefresh = onTokenRefresh(messaging, token => {
      console.log('[FCM] Token refreshed:', token);
    });
    unsubscribers.push(unsubscribeTokenRefresh);

    // Case 3: Quit/killed state notification tapped to launch app
    checkInitialNotification().catch(() => {});

    // Also show persisted background notification if user returns to app from recents
    const appStateSubscription = AppState.addEventListener('change', state => {
      if (state === 'active') {
        consumePendingBackgroundNotification();
      }
    });
    unsubscribers.push(() => appStateSubscription.remove());

    if (Platform.OS === 'android') {
      const autoLaunchSubscription = DeviceEventEmitter.addListener(
        'SosAutoLaunchNotification',
        (payloadJson: string) => {
          try {
            const parsed = JSON.parse(payloadJson) as RemoteMessage;
            AsyncStorage.removeItem(PENDING_BG_NOTIFICATION_KEY).catch(
              () => {},
            );
            triggerNotificationModal(parsed);
          } catch (error) {
            console.warn('[FCM] Failed to parse auto-launch payload:', error);
          }
        },
      );
      unsubscribers.push(() => autoLaunchSubscription.remove());
    }
  } catch (error) {
    console.warn('[FCM] Failed to setup notification listeners:', error);
  }

  return () => {
    unsubscribers.forEach(unsubscribe => {
      try {
        unsubscribe();
      } catch {}
    });
  };
};
