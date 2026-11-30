import React from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import SubmitButton from '../elements/SubmitButton';

export interface GuardAddedModalProps {
  visible: boolean;
  guardId: string;
  pin: string;
  onDone: () => void;
}

const GuardAddedModal: React.FC<GuardAddedModalProps> = ({
  visible,
  guardId,
  pin,
  onDone,
}) => {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onDone}
    >
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.headerRow}>
            <View style={styles.iconCircle} />
            <View style={styles.headerTextColumn}>
              <Text style={styles.titleText}>Guard added successfully</Text>
              <Text style={styles.subtitleText}>
                Guard profile has been created.
              </Text>
            </View>
          </View>

          <View style={styles.detailsList}>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Guard ID</Text>
              <Text style={styles.detailValue}>{guardId}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>PIN</Text>
              <Text style={styles.detailValue}>{pin}</Text>
            </View>
          </View>

          <SubmitButton
            title="Done"
            onPress={onDone}
            containerStyle={styles.doneBtnContainer}
          />
        </View>
      </View>
    </Modal>
  );
};

export default GuardAddedModal;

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
    width: wp(12),
    height: wp(12),
    borderRadius: wp(6),
    backgroundColor: COLORS.avatarBg,
    marginRight: wp(3.5),
  },
  headerTextColumn: {
    flex: 1,
  },
  titleText: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.l2,
    color: COLORS.darkText,
  },
  subtitleText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
    marginTop: hp(0.35),
  },
  detailsList: {
    marginTop: hp(3),
    gap: hp(2),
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
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
  },
  doneBtnContainer: {
    paddingTop: hp(2.8),
  },
});
