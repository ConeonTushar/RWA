import React from 'react';
import {
  Image,
  Modal,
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
  onClose: () => void;
}

const VisitorDetailModal: React.FC<VisitorDetailModalProps> = ({
  visible,
  visitor,
  onClose,
}) => {
  if (!visitor) {
    return null;
  }

  const rows = [
    { label: 'Flat number', value: visitor.flat },
    { label: 'Visitor type', value: visitor.visitorType },
    { label: 'Entry time', value: visitor.entryTime },
    { label: 'Time inside', value: visitor.timeInside || '1h 20m' },
    { label: 'Guard', value: visitor.guardName },
  ];

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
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

          <View style={styles.detailsList}>
            {rows.map(row => (
              <View key={row.label} style={styles.detailRow}>
                <Text style={styles.detailLabel}>{row.label}</Text>
                <Text style={styles.detailValue}>{row.value}</Text>
              </View>
            ))}
          </View>
        </View>
      </View>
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
  },
});
