import React from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import SubmitButton from '../elements/SubmitButton';

export interface ConfirmBroadcastModalProps {
  visible: boolean;
  loading?: boolean;
  onSendAlert: () => void;
  onCancel: () => void;
}

const ConfirmBroadcastModal: React.FC<ConfirmBroadcastModalProps> = ({
  visible,
  loading = false,
  onSendAlert,
  onCancel,
}) => {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.headerRow}>
            <View style={styles.iconCircle} />
            <Text style={styles.titleText}>Confirm emergency broadcast</Text>
          </View>

          <Text style={styles.subtitleText}>
            This alerts every resident now.
          </Text>

          <SubmitButton
            title="Send alert"
            onPress={onSendAlert}
            loading={loading}
            containerStyle={styles.noTopPadding}
          />

          <SubmitButton
            title="Cancel"
            variant="outline"
            onPress={onCancel}
            disabled={loading}
            containerStyle={styles.secondaryBtnContainer}
          />
        </View>
      </View>
    </Modal>
  );
};

export default ConfirmBroadcastModal;

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 15, 17, 0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    width: '100%',
    backgroundColor: COLORS.white,
    borderTopLeftRadius: wp(6),
    borderTopRightRadius: wp(6),
    paddingHorizontal: wp(5.5),
    paddingTop: hp(3),
    paddingBottom: hp(3.5),
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconCircle: {
    width: wp(10),
    height: wp(10),
    borderRadius: wp(5),
    backgroundColor: COLORS.approvalChipActiveBg,
    marginRight: wp(3.5),
  },
  titleText: {
    flex: 1,
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.l2,
    color: COLORS.darkText,
  },
  subtitleText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
    marginTop: hp(2),
    marginBottom: hp(2.8),
  },
  noTopPadding: {
    paddingTop: 0,
  },
  secondaryBtnContainer: {
    paddingTop: hp(1.4),
  },
});
