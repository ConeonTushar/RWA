import React from 'react';
import {
  ActivityIndicator,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import VectorIcon from '../elements/VectorIcon';
import { VisitorItemData } from './types';

export interface VisitorDetailModalProps {
  visible: boolean;
  visitor: VisitorItemData | null;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  onClose: () => void;
}

const VisitorDetailModal: React.FC<VisitorDetailModalProps> = ({
  visible,
  visitor,
  loading = false,
  error = null,
  onRetry,
  onClose,
}) => {
  if (!visible) {
    return null;
  }

  const rows = visitor
    ? [
        { label: 'Flat number', value: visitor.flat },
        { label: 'Visitor type', value: visitor.visitorType },
        ...(visitor.mobileNumber
          ? [{ label: 'Mobile', value: visitor.mobileNumber }]
          : []),
        ...(visitor.purpose
          ? [{ label: 'Purpose', value: visitor.purpose }]
          : []),
        { label: 'Entry time', value: visitor.entryTime },
        ...(visitor.exitTime
          ? [{ label: 'Exit time', value: visitor.exitTime }]
          : []),
        { label: 'Time inside', value: visitor.timeInside || '-' },
        // { label: 'Guard', value: visitor.guardName },
        ...(visitor.vehicleNumber
          ? [
              {
                label: 'Vehicle',
                value: visitor.vehicleType
                  ? `${visitor.vehicleNumber} (${visitor.vehicleType})`
                  : visitor.vehicleNumber,
              },
            ]
          : []),
        ...(visitor.notes ? [{ label: 'Notes', value: visitor.notes }] : []),
      ]
    : [];

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={() => {}}>
          <View style={styles.headerRow}>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Close visitor details"
              activeOpacity={0.7}
              onPress={onClose}
              style={styles.backBtn}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <VectorIcon
                type="Feather"
                name="chevron-left"
                size={wp(5.8)}
                color={COLORS.darkText}
              />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Visitor</Text>
          </View>

          {loading ? (
            <View style={styles.loaderBox}>
              <ActivityIndicator size="large" color={COLORS.primary} />
            </View>
          ) : error && !visitor ? (
            <View style={styles.loaderBox}>
              <Text style={styles.errorText}>{error}</Text>
              {onRetry ? (
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={onRetry}
                  style={styles.retryButton}
                >
                  <Text style={styles.retryText}>Retry</Text>
                </TouchableOpacity>
              ) : null}
            </View>
          ) : visitor ? (
            <>
              <View style={styles.profileCenter}>
                {visitor.avatarUrl ? (
                  <Image
                    source={{ uri: visitor.avatarUrl }}
                    style={styles.avatarImage}
                  />
                ) : (
                  <View style={styles.avatarFallback}>
                    <VectorIcon
                      type="Feather"
                      name="user"
                      size={wp(10)}
                      color={COLORS.textSecondary}
                    />
                  </View>
                )}
                <Text style={styles.visitorName}>{visitor.name}</Text>
              </View>

              <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.detailsList}
              >
                {rows.map(row => (
                  <View key={row.label} style={styles.detailRow}>
                    <Text style={styles.detailLabel}>{row.label}</Text>
                    <Text style={styles.detailValue}>{row.value}</Text>
                  </View>
                ))}
              </ScrollView>
            </>
          ) : null}
        </Pressable>
      </Pressable>
    </Modal>
  );
};

export default VisitorDetailModal;

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 15, 17, 0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    width: '100%',
    maxHeight: '85%',
    backgroundColor: COLORS.white,
    borderTopLeftRadius: wp(7),
    borderTopRightRadius: wp(7),
    paddingHorizontal: wp(5.5),
    paddingTop: hp(2.4),
    paddingBottom: hp(4),
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backBtn: {
    marginRight: wp(2.5),
  },
  headerTitle: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.l2,
    color: COLORS.darkText,
  },
  loaderBox: {
    paddingVertical: hp(8),
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.red,
    textAlign: 'center',
  },
  retryButton: {
    marginTop: hp(1.8),
    paddingHorizontal: wp(5),
    paddingVertical: hp(0.9),
    borderRadius: wp(5),
    backgroundColor: COLORS.primary,
  },
  retryText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.white,
  },
  profileCenter: {
    alignItems: 'center',
    marginTop: hp(2.5),
    marginBottom: hp(3),
  },
  avatarImage: {
    width: wp(26),
    height: wp(26),
    borderRadius: wp(13),
  },
  avatarFallback: {
    width: wp(26),
    height: wp(26),
    borderRadius: wp(13),
    backgroundColor: COLORS.lightGrey,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  visitorName: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.l2,
    color: COLORS.darkText,
    marginTop: hp(1.6),
  },
  detailsList: {
    gap: hp(2.2),
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  detailLabel: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.textSecondary,
  },
  detailValue: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
    flexShrink: 1,
    textAlign: 'right',
    marginLeft: wp(4),
  },
});
