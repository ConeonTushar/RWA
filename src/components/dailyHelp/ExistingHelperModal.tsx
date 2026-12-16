import React from 'react';
import {
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import SubmitButton from '../elements/SubmitButton';

export interface ExistingHelperInfo {
  name: string;
  role: string;
  profileImage?: string;
}

export interface ExistingHelperModalProps {
  visible: boolean;
  helper: ExistingHelperInfo | null;
  onCancel: () => void;
  onAddHelper: () => void;
}

const ExistingHelperModal: React.FC<ExistingHelperModalProps> = ({
  visible,
  helper,
  onCancel,
  onAddHelper,
}) => {
  if (!helper) {
    return null;
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <Pressable style={styles.overlay} onPress={onCancel}>
        <Pressable style={styles.card} onPress={() => {}}>
          <View style={styles.headerRow}>
            <View style={styles.statusIconCircle} />
            <View style={styles.headerTextCol}>
              <Text style={styles.titleText}>Existing Helper Found</Text>
              <Text style={styles.subtitleText}>
                This person is already registered in the community.
              </Text>
            </View>
          </View>

          <View style={styles.dashedDivider} />

          <View style={styles.helperRow}>
            {helper.profileImage ? (
              <Image
                source={{ uri: helper.profileImage }}
                style={styles.avatarCircle}
              />
            ) : (
              <View style={styles.avatarPlaceholder} />
            )}
            <View style={styles.helperInfoCol}>
              <Text style={styles.helperName}>{helper.name}</Text>
              <Text style={styles.helperRole}>
                {helper.role} · Registered Helper
              </Text>
            </View>
          </View>

          <View style={styles.actionsRow}>
            <SubmitButton
              title="Cancel"
              variant="outline"
              onPress={onCancel}
              containerStyle={styles.halfBtnContainer}
              buttonStyle={styles.cancelBtn}
              textStyle={styles.cancelBtnText}
            />
            <SubmitButton
              title="Add helper"
              variant="primary"
              onPress={onAddHelper}
              containerStyle={styles.halfBtnContainer}
              buttonStyle={styles.addBtn}
              textStyle={styles.addBtnText}
            />
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

export default ExistingHelperModal;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 15, 17, 0.45)',
    justifyContent: 'flex-end',
    paddingHorizontal: wp(4),
    paddingBottom: hp(3),
  },
  card: {
    width: '100%',
    backgroundColor: COLORS.white,
    borderRadius: wp(5),
    paddingHorizontal: wp(5),
    paddingVertical: hp(2.6),
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusIconCircle: {
    width: wp(12.5),
    height: wp(12.5),
    borderRadius: wp(6.25),
    backgroundColor: COLORS.approvalChipActiveBg,
    marginRight: wp(3.5),
  },
  headerTextCol: {
    flex: 1,
  },
  titleText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.l2,
    color: COLORS.darkText,
  },
  subtitleText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.textSecondary,
    marginTop: hp(0.35),
  },
  dashedDivider: {
    borderBottomWidth: 1,
    borderStyle: 'dashed',
    borderColor: COLORS.dashedBorder,
    marginVertical: hp(2.2),
  },
  helperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: hp(2.8),
  },
  avatarCircle: {
    width: wp(14.5),
    height: wp(14.5),
    borderRadius: wp(7.25),
    marginRight: wp(3.8),
  },
  avatarPlaceholder: {
    width: wp(14.5),
    height: wp(14.5),
    borderRadius: wp(7.25),
    backgroundColor: COLORS.avatarBg,
    marginRight: wp(3.8),
  },
  helperInfoCol: {
    flex: 1,
  },
  helperName: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.l2,
    color: COLORS.darkText,
  },
  helperRole: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
    marginTop: hp(0.3),
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(3),
  },
  halfBtnContainer: {
    flex: 1,
    paddingTop: 0,
  },
  cancelBtn: {
    height: hp(5.6),
    borderRadius: wp(3),
    borderColor: COLORS.darkBtn,
  },
  cancelBtnText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
  },
  addBtn: {
    height: hp(5.6),
    borderRadius: wp(3),
    backgroundColor: COLORS.darkBtn,
  },
  addBtnText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.white,
  },
});
