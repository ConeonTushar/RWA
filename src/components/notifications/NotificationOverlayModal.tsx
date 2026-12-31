import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Modal,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { RemoteMessage } from '@react-native-firebase/messaging';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import VectorIcon from '../elements/VectorIcon';
import {
  extractNotificationContent,
  navigateToNotificationTarget,
  subscribeToForegroundNotification,
  subscribeToNotificationModalDismiss,
} from '../../services/fcmService';
import {
  playMedicalAlertSound,
  stopAlertSound,
} from '../../services/soundService';

const formatTime = (sentTime?: number): string => {
  if (!sentTime || Number.isNaN(sentTime)) {
    return 'Just now';
  }
  try {
    return new Date(sentTime).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return 'Just now';
  }
};

const toLabel = (value: unknown): string =>
  typeof value === 'string' && value.trim().length > 0 ? value.trim() : '';

const COLOR_NAME_MAP: Record<string, string> = {
  red: '#EF4444',
  orange: '#F97316',
  amber: '#F59E0B',
  yellow: '#EAB308',
  green: '#0B6A4C',
  emerald: '#10B981',
  blue: '#2563EB',
  purple: '#7C3AED',
};

const normalizeHexColor = (value: unknown): string | null => {
  const raw = toLabel(value);
  if (!/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(raw)) {
    return null;
  }
  if (raw.length === 4) {
    const [, r, g, b] = raw;
    return `#${r}${r}${g}${g}${b}${b}`.toUpperCase();
  }
  return raw.toUpperCase();
};

const hexToRgb = (hex: string): { r: number; g: number; b: number } => {
  const clean = hex.replace('#', '');
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
};

const rgbToHex = (r: number, g: number, b: number): string => {
  const clamp = (n: number) =>
    Math.max(0, Math.min(255, Math.round(n)))
      .toString(16)
      .padStart(2, '0');
  return `#${clamp(r)}${clamp(g)}${clamp(b)}`.toUpperCase();
};

const darkenHex = (hex: string, amount: number): string => {
  const { r, g, b } = hexToRgb(hex);
  const factor = 1 - amount;
  return rgbToHex(r * factor, g * factor, b * factor);
};

const tintHexWithWhite = (hex: string, whiteRatio = 0.88): string => {
  const { r, g, b } = hexToRgb(hex);
  const mix = (channel: number) => channel + (255 - channel) * whiteRatio;
  return rgbToHex(mix(r), mix(g), mix(b));
};

const resolveThemeColor = (
  colorValue: unknown,
  colorNameValue: unknown,
): string | null => {
  const hex = normalizeHexColor(colorValue);
  if (hex) {
    return hex;
  }
  const colorName = toLabel(colorNameValue).toLowerCase();
  return COLOR_NAME_MAP[colorName] ?? null;
};

interface OverlayTheme {
  accent: string;
  softBg: string;
  buttonBg: string;
  gradient: [string, string, string];
}

const getOverlayTheme = (
  isSos: boolean,
  colorValue: unknown,
  colorNameValue: unknown,
): OverlayTheme => {
  const resolvedHex = resolveThemeColor(colorValue, colorNameValue);
  if (resolvedHex) {
    return {
      accent: resolvedHex,
      softBg: tintHexWithWhite(resolvedHex, 0.88),
      buttonBg: resolvedHex,
      gradient: [
        resolvedHex,
        darkenHex(resolvedHex, 0.12),
        darkenHex(resolvedHex, 0.24),
      ],
    };
  }

  if (isSos) {
    return {
      accent: COLORS.sosRed,
      softBg: COLORS.badgeUrgentBg,
      buttonBg: COLORS.sosRed,
      gradient: ['#F3323B', '#E5202A', '#D61822'],
    };
  }

  return {
    accent: COLORS.greenPrimary,
    softBg: COLORS.badgeGreenBg,
    buttonBg: COLORS.darkBtn,
    gradient: [COLORS.greenPrimary, '#0A5A40', '#084A35'],
  };
};

const NotificationOverlayModal: React.FC = () => {
  const insets = useSafeAreaInsets();
  const [remoteMessage, setRemoteMessage] = useState<RemoteMessage | null>(
    null,
  );
  const [isMuted, setIsMuted] = useState(false);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const unsubscribeShow = subscribeToForegroundNotification(message => {
      // setIsMuted(true);
      setRemoteMessage(message);
    });
    const unsubscribeDismiss = subscribeToNotificationModalDismiss(() => {
      stopAlertSound();
      setRemoteMessage(null);
    });

    return () => {
      unsubscribeShow();
      unsubscribeDismiss();
    };
  }, []);

  useEffect(() => {
    if (!remoteMessage) {
      pulseAnim.setValue(1);
      return;
    }

    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.08,
          duration: 850,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 850,
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();

    return () => {
      loop.stop();
    };
  }, [remoteMessage, pulseAnim]);

  useEffect(() => {
    if (!remoteMessage) {
      return;
    }

    const data = remoteMessage.data ?? {};
    const type = toLabel(data.type).toLowerCase();
    const shouldPlayAlert = type === 'sos';

    if (shouldPlayAlert && !isMuted) {
      playMedicalAlertSound();
    } else {
      stopAlertSound();
    }

    return () => {
      stopAlertSound();
    };
  }, [remoteMessage, isMuted]);

  if (!remoteMessage) {
    return null;
  }

  const { title, body } = extractNotificationContent(remoteMessage);
  const data = remoteMessage.data ?? {};
  const notificationType = toLabel(data.type).toLowerCase();
  const isSos = notificationType === 'sos';

  const residentName = toLabel(data.residentName);
  const towerName = toLabel(data.towerName);
  const flatNumber = toLabel(data.flatNumber);
  const emergencyType = toLabel(data.emergencyType) || toLabel(data.sosType);
  const sosId = toLabel(data.sosId);
  const locationLabel = [
    towerName && `Tower ${towerName}`,
    flatNumber && `Flat ${flatNumber}`,
  ]
    .filter(Boolean)
    .join(' • ');

  const theme = getOverlayTheme(isSos, data.color, data.colorName);

  const handleClose = () => {
    stopAlertSound();
    setRemoteMessage(null);
  };

  const handlePrimaryAction = () => {
    stopAlertSound();
    const current = remoteMessage;
    setRemoteMessage(null);
    navigateToNotificationTarget(current);
  };

  const handleToggleMute = () => {
    setIsMuted(prev => !prev);
  };

  return (
    <Modal
      visible={Boolean(remoteMessage)}
      transparent={false}
      animationType="fade"
      statusBarTranslucent
      onRequestClose={handleClose}
    >
      <StatusBar barStyle="light-content" />
      <LinearGradient
        colors={theme.gradient}
        style={[
          styles.container,
          {
            paddingTop: Math.max(insets.top, hp(2.5)) + hp(1),
            paddingBottom: Math.max(insets.bottom, hp(2.5)) + hp(1),
          },
        ]}
      >
        {/* Top Header */}
        <View style={styles.header}>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Close notification"
            activeOpacity={0.8}
            onPress={handleClose}
            style={styles.backButton}
          >
            <VectorIcon
              type="Feather"
              name="chevron-left"
              size={wp(6.5)}
              color={COLORS.white}
            />
          </TouchableOpacity>

          <View style={styles.headerTextWrap}>
            <Text style={styles.headerTitle} numberOfLines={2}>
              {isSos ? 'Emergency SOS' : title}
            </Text>
            <Text style={styles.headerSubtitle} numberOfLines={3}>
              {body || 'New emergency alert received from your society.'}
            </Text>
          </View>

          <View style={styles.headerRight}>
            {isSos ? (
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel={
                  isMuted ? 'Unmute alert sound' : 'Mute alert sound'
                }
                activeOpacity={0.8}
                onPress={handleToggleMute}
                style={styles.muteButton}
              >
                <VectorIcon
                  type="Feather"
                  name={isMuted ? 'volume-x' : 'volume-2'}
                  size={wp(4.5)}
                  color={COLORS.white}
                />
              </TouchableOpacity>
            ) : null}

            <View style={styles.timePill}>
              <Text style={styles.timePillText}>
                {formatTime(remoteMessage.sentTime)}
              </Text>
            </View>
          </View>
        </View>

        {/* Center Pulsing Circle */}
        <View style={styles.centerSection}>
          <Animated.View
            style={[styles.outerRing, { transform: [{ scale: pulseAnim }] }]}
          >
            <View style={styles.middleRing}>
              <TouchableOpacity
                activeOpacity={0.9}
                onPress={handlePrimaryAction}
                style={styles.innerCircle}
              >
                {isSos ? (
                  <>
                    <Text style={styles.sosMainText}>SOS</Text>
                    <Text style={styles.sosSubText} numberOfLines={1}>
                      {emergencyType
                        ? `${emergencyType.toUpperCase()} ALERT`
                        : 'Emergency assistance'}
                    </Text>
                  </>
                ) : (
                  <>
                    <VectorIcon
                      type="Feather"
                      name="bell"
                      size={wp(10)}
                      color={theme.accent}
                    />
                    <Text
                      style={[styles.notifSubText, { color: theme.accent }]}
                    >
                      ALERT
                    </Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </Animated.View>
        </View>

        {/* Bottom Details Card + Actions */}
        <View style={styles.bottomSection}>
          <View style={styles.infoCard}>
            <View style={styles.infoCardHeader}>
              <View
                style={[styles.avatarBox, { backgroundColor: theme.softBg }]}
              >
                <VectorIcon
                  type="Feather"
                  name={isSos ? 'alert-triangle' : 'bell'}
                  size={wp(6)}
                  color={theme.accent}
                />
              </View>

              <View style={styles.infoPrimary}>
                <Text style={styles.infoTitle} numberOfLines={1}>
                  {locationLabel || title}
                </Text>
                <Text style={styles.infoSubtitle} numberOfLines={2}>
                  {residentName
                    ? `Raised by ${residentName}`
                    : body || 'Tap below to inspect details'}
                </Text>
              </View>

              <View
                style={[styles.statusBadge, { backgroundColor: theme.softBg }]}
              >
                <Text style={[styles.statusBadgeText, { color: theme.accent }]}>
                  {emergencyType
                    ? emergencyType.toUpperCase()
                    : isSos
                    ? 'URGENT'
                    : 'NEW'}
                </Text>
              </View>
            </View>

            {(residentName || locationLabel || emergencyType || sosId) && (
              <View style={styles.metaGrid}>
                {residentName ? (
                  <View style={styles.metaRow}>
                    <Text style={styles.metaLabel}>Resident</Text>
                    <Text style={styles.metaValue}>{residentName}</Text>
                  </View>
                ) : null}
                {locationLabel ? (
                  <View style={styles.metaRow}>
                    <Text style={styles.metaLabel}>Location</Text>
                    <Text style={styles.metaValue}>{locationLabel}</Text>
                  </View>
                ) : null}
                {emergencyType ? (
                  <View style={styles.metaRow}>
                    <Text style={styles.metaLabel}>Emergency Type</Text>
                    <Text style={[styles.metaValue, { color: theme.accent }]}>
                      {emergencyType.toUpperCase()}
                    </Text>
                  </View>
                ) : null}
                {sosId ? (
                  <View style={styles.metaRow}>
                    <Text style={styles.metaLabel}>Alert ID</Text>
                    <Text style={styles.metaValue}>#{sosId}</Text>
                  </View>
                ) : null}
              </View>
            )}

            <View style={styles.actionRow}>
              <TouchableOpacity
                accessibilityRole="button"
                activeOpacity={0.85}
                onPress={handleClose}
                style={styles.dismissBtn}
              >
                <Text style={styles.dismissBtnText}>Dismiss</Text>
              </TouchableOpacity>

              <TouchableOpacity
                accessibilityRole="button"
                activeOpacity={0.85}
                onPress={handlePrimaryAction}
                style={[styles.primaryBtn, { backgroundColor: theme.buttonBg }]}
              >
                <Text style={styles.primaryBtnText}>
                  {isSos ? 'View SOS Alert' : 'View Notifications'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <Text style={styles.footerHint}>
            {isSos
              ? 'Respond immediately or review full alert details in SOS Monitor.'
              : 'Tap View Notifications to see all society updates.'}
          </Text>
        </View>
      </LinearGradient>
    </Modal>
  );
};

export default NotificationOverlayModal;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: wp(5),
    justifyContent: 'space-between',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: wp(2.5),
  },
  backButton: {
    width: wp(9),
    height: wp(9),
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: hp(0.2),
  },
  headerTextWrap: {
    flex: 1,
  },
  headerTitle: {
    fontFamily: FONTS.BOLD_OUTFIT,
    fontSize: FONTSIZE.h5,
    color: COLORS.white,
    marginBottom: hp(0.5),
  },
  headerSubtitle: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.minSmall,
    color: 'rgba(255, 255, 255, 0.9)',
    lineHeight: hp(2.3),
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(2),
    marginTop: hp(0.3),
  },
  muteButton: {
    width: wp(8),
    height: wp(8),
    borderRadius: wp(4),
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  timePill: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: wp(2.8),
    paddingVertical: hp(0.5),
    borderRadius: wp(4),
  },
  timePillText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.minTiny,
    color: COLORS.white,
  },
  centerSection: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outerRing: {
    width: wp(68),
    height: wp(68),
    borderRadius: wp(34),
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  middleRing: {
    width: wp(54),
    height: wp(54),
    borderRadius: wp(27),
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  innerCircle: {
    width: wp(44),
    height: wp(44),
    borderRadius: wp(22),
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: wp(3),
    shadowColor: COLORS.shadowBlack,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 18,
    elevation: 12,
  },
  sosMainText: {
    fontFamily: FONTS.BOLD_OUTFIT,
    fontSize: FONTSIZE.h2,
    color: COLORS.darkText,
    letterSpacing: 1,
  },
  sosSubText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.tiny,
    color: COLORS.charcoalText,
    marginTop: hp(0.3),
    textAlign: 'center',
  },
  notifSubText: {
    fontFamily: FONTS.BOLD_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.greenPrimary,
    marginTop: hp(0.8),
    letterSpacing: 1,
  },
  bottomSection: {
    gap: hp(1.4),
  },
  infoCard: {
    backgroundColor: COLORS.white,
    borderRadius: wp(5),
    padding: wp(4.2),
    shadowColor: COLORS.shadowBlack,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 16,
    elevation: 10,
  },
  infoCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(3),
  },
  avatarBox: {
    width: wp(12),
    height: wp(12),
    borderRadius: wp(3),
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoPrimary: {
    flex: 1,
  },
  infoTitle: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.l2,
    color: COLORS.darkText,
  },
  infoSubtitle: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.minSmall,
    color: COLORS.textSecondary,
    marginTop: hp(0.2),
  },
  statusBadge: {
    paddingHorizontal: wp(2.8),
    paddingVertical: hp(0.5),
    borderRadius: wp(4),
  },
  statusBadgeText: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.minTiny,
  },
  metaGrid: {
    marginTop: hp(1.5),
    paddingTop: hp(1.2),
    borderTopWidth: 1,
    borderTopColor: COLORS.statCardBorder,
    gap: hp(0.7),
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  metaLabel: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.minSmall,
    color: COLORS.textSecondary,
  },
  metaValue: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.minSmall,
    color: COLORS.darkText,
  },
  actionRow: {
    flexDirection: 'row',
    gap: wp(2.5),
    marginTop: hp(1.8),
  },
  dismissBtn: {
    flex: 1,
    height: hp(5.2),
    borderRadius: wp(3),
    backgroundColor: COLORS.lightGrey,
    borderWidth: 1,
    borderColor: COLORS.inputBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dismissBtnText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.charcoalText,
  },
  primaryBtn: {
    flex: 1.5,
    height: hp(5.2),
    borderRadius: wp(3),
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.white,
  },
  footerHint: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.tiny,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
    paddingHorizontal: wp(4),
  },
});
