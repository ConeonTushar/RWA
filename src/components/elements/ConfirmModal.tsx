import React from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import VectorIcon, { IconType } from './VectorIcon';

export interface ConfirmModalProps {
  visible: boolean;
  title: string;
  message?: string;
  confirmText?: string;
  cancelText?: string;
  destructive?: boolean;
  loading?: boolean;
  iconName?: string;
  iconType?: IconType;
  closeOnBackdropPress?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

/**
 * Reusable confirmation modal for destructive and standard user confirmations.
 */
const ConfirmModal: React.FC<ConfirmModalProps> = ({
  visible,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  destructive = false,
  loading = false,
  iconName,
  iconType = 'Feather',
  closeOnBackdropPress = true,
  onConfirm,
  onCancel,
}) => {
  const handleBackdropPress = () => {
    if (closeOnBackdropPress && !loading) {
      onCancel();
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={loading ? undefined : onCancel}
    >
      <Pressable style={styles.backdrop} onPress={handleBackdropPress}>
        <Pressable style={styles.card} onPress={e => e.stopPropagation()}>
          {iconName ? (
            <View
              style={[
                styles.iconCircle,
                destructive
                  ? styles.destructiveIconCircle
                  : styles.defaultIconCircle,
              ]}
            >
              <VectorIcon
                type={iconType}
                name={iconName}
                size={wp(6)}
                color={destructive ? COLORS.badgeUrgentText : COLORS.darkText}
              />
            </View>
          ) : null}

          <Text style={styles.title}>{title}</Text>
          {message ? <Text style={styles.message}>{message}</Text> : null}

          <View style={styles.actionsRow}>
            <TouchableOpacity
              accessibilityRole="button"
              activeOpacity={0.8}
              disabled={loading}
              onPress={onCancel}
              style={styles.cancelButton}
            >
              <Text style={styles.cancelText}>{cancelText}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              accessibilityRole="button"
              activeOpacity={0.85}
              disabled={loading}
              onPress={onConfirm}
              style={[
                styles.confirmButton,
                destructive
                  ? styles.destructiveConfirmButton
                  : styles.defaultConfirmButton,
                loading && styles.disabledButton,
              ]}
            >
              {loading ? (
                <ActivityIndicator size="small" color={COLORS.white} />
              ) : (
                <Text style={styles.confirmText}>{confirmText}</Text>
              )}
            </TouchableOpacity>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

export default ConfirmModal;

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: wp(6),
  },
  card: {
    width: '100%',
    maxWidth: wp(86),
    backgroundColor: COLORS.white,
    borderRadius: wp(4.5),
    paddingHorizontal: wp(5.5),
    paddingTop: hp(2.8),
    paddingBottom: hp(2.4),
    alignItems: 'center',
    shadowColor: COLORS.shadowBlack,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 18,
    elevation: 12,
  },
  iconCircle: {
    width: wp(13),
    height: wp(13),
    borderRadius: wp(6.5),
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: hp(1.5),
  },
  destructiveIconCircle: {
    backgroundColor: COLORS.badgeUrgentBg,
  },
  defaultIconCircle: {
    backgroundColor: COLORS.lightGrey,
  },
  title: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.l1,
    color: COLORS.darkText,
    textAlign: 'center',
  },
  message: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.minSmall,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: hp(0.8),
    lineHeight: hp(2.3),
  },
  actionsRow: {
    flexDirection: 'row',
    width: '100%',
    gap: wp(3),
    marginTop: hp(2.4),
  },
  cancelButton: {
    flex: 1,
    height: hp(5.2),
    borderRadius: wp(3),
    backgroundColor: COLORS.lightGrey,
    borderWidth: 1,
    borderColor: COLORS.inputBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.charcoalText,
  },
  confirmButton: {
    flex: 1,
    height: hp(5.2),
    borderRadius: wp(3),
    alignItems: 'center',
    justifyContent: 'center',
  },
  destructiveConfirmButton: {
    backgroundColor: COLORS.badgeUrgentText,
  },
  defaultConfirmButton: {
    backgroundColor: COLORS.darkBtn,
  },
  disabledButton: {
    opacity: 0.75,
  },
  confirmText: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.white,
  },
});
