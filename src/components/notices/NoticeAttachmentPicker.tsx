import React from 'react';
import {
  StyleProp,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import VectorIcon from '../elements/VectorIcon';
import { NoticeAttachment } from './types';

export interface NoticeAttachmentPickerProps {
  attachments: NoticeAttachment[];
  onAddFile: () => void;
  onRemoveFile: (id: string) => void;
  containerStyle?: StyleProp<ViewStyle>;
}

const NoticeAttachmentPicker: React.FC<NoticeAttachmentPickerProps> = ({
  attachments,
  onAddFile,
  onRemoveFile,
  containerStyle,
}) => {
  return (
    <View style={[styles.container, containerStyle]}>
      <Text style={styles.sectionLabel}>Attachments</Text>

      <TouchableOpacity
        activeOpacity={0.75}
        onPress={onAddFile}
        style={styles.dropzone}
      >
        <VectorIcon
          type="Feather"
          name="upload"
          size={wp(5.5)}
          color={COLORS.darkText}
        />
        <Text style={styles.addFilesText}>Add files</Text>
        <Text style={styles.hintText}>Recommended under 10 mb</Text>
      </TouchableOpacity>

      {attachments.length > 0 && (
        <View style={styles.attachmentList}>
          {attachments.map(file => (
            <View key={file.id} style={styles.attachmentChip}>
              <View style={styles.attachmentInfo}>
                <VectorIcon
                  type="Feather"
                  name="file-text"
                  size={wp(4)}
                  color={COLORS.greenPrimary}
                />
                <Text style={styles.attachmentName} numberOfLines={1}>
                  {file.name}
                </Text>
                <Text style={styles.attachmentSize}>{file.sizeLabel}</Text>
              </View>
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel={`Remove ${file.name}`}
                onPress={() => onRemoveFile(file.id)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <VectorIcon
                  type="Feather"
                  name="x"
                  size={wp(4)}
                  color={COLORS.textSecondary}
                />
              </TouchableOpacity>
            </View>
          ))}
        </View>
      )}
    </View>
  );
};

export default NoticeAttachmentPicker;

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  sectionLabel: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.tiny,
    color: COLORS.darkText,
    marginBottom: hp(1.2),
  },
  dropzone: {
    width: '100%',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: COLORS.cardBorder,
    borderRadius: wp(3.5),
    paddingVertical: hp(2.6),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.white,
  },
  addFilesText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.tiny,
    color: COLORS.darkText,
    marginTop: hp(0.9),
  },
  hintText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.textSecondary,
    marginTop: hp(0.3),
  },
  attachmentList: {
    marginTop: hp(1.2),
    gap: hp(0.8),
  },
  attachmentChip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.lightGrey,
    borderRadius: wp(2.5),
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    paddingHorizontal: wp(3.5),
    paddingVertical: hp(1),
  },
  attachmentInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: wp(2),
    gap: wp(2),
  },
  attachmentName: {
    flex: 1,
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.darkText,
  },
  attachmentSize: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.textSecondary,
  },
});
