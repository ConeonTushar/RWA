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
import moment from 'moment';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import SubmitButton from '../elements/SubmitButton';
import VectorIcon from '../elements/VectorIcon';
import { NoticeFilterOption } from './types';

export interface NoticeDetailModalData {
  id: number;
  title: string;
  message: string;
  categoryId: number;
  categoryName: string;
  audience: string[];
  attachments: string[] | null;
  status: string;
  scheduledAt: string | null;
  publishedAt: string | null;
  createdAt?: string;
}

export interface NoticeDetailModalProps {
  visible: boolean;
  loading?: boolean;
  deleting?: boolean;
  error?: string | null;
  notice: NoticeDetailModalData | null;
  audienceOptions?: NoticeFilterOption[];
  onClose: () => void;
  onEdit?: (notice: NoticeDetailModalData) => void;
  onDelete?: (notice: NoticeDetailModalData) => void;
}

const IMAGE_EXTENSION_REGEX = /\.(png|jpe?g|webp|gif)(\?.*)?$/i;

const getStatusBadgeStyle = (status: string) => {
  switch (status) {
    case 'published':
      return {
        bg: COLORS.approvalChipActiveBg,
        text: COLORS.approvalChipActiveText,
        label: 'Published',
      };
    case 'scheduled':
      return {
        bg: COLORS.approvalAmberBg,
        text: COLORS.approvalAmberText,
        label: 'Scheduled',
      };
    case 'draft':
    case 'drafts':
      return {
        bg: COLORS.lightGrey,
        text: COLORS.textSecondary,
        label: 'Draft',
      };
    default:
      return {
        bg: COLORS.lightGrey,
        text: COLORS.textSecondary,
        label: status.replace(/_/g, ' '),
      };
  }
};

const NoticeDetailModal: React.FC<NoticeDetailModalProps> = ({
  visible,
  loading = false,
  deleting = false,
  error = null,
  notice,
  audienceOptions = [],
  onClose,
  onEdit,
  onDelete,
}) => {
  const audienceLabelMap = new Map(
    audienceOptions.map(opt => [opt.value, opt.name]),
  );

  const audienceText = notice?.audience?.length
    ? notice.audience
        .map(val => audienceLabelMap.get(val) ?? val.replace(/_/g, ' '))
        .join(', ')
    : '-';

  const dateLabel = notice?.scheduledAt
    ? `Scheduled for ${moment(notice.scheduledAt).format('DD MMM YYYY · hh:mm A')}`
    : notice?.publishedAt
      ? `Published on ${moment(notice.publishedAt).format('DD MMM YYYY · hh:mm A')}`
      : notice?.createdAt
        ? `Created on ${moment(notice.createdAt).format('DD MMM YYYY · hh:mm A')}`
        : '';

  const statusBadge = getStatusBadgeStyle(notice?.status ?? '');

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={() => {}}>
          <View style={styles.headerRow}>
            <Text style={styles.modalTitle}>Notice Details</Text>
            <View style={styles.headerActions}>
              {onDelete && notice && !loading && !error && (
                <TouchableOpacity
                  accessibilityRole="button"
                  accessibilityLabel="Delete notice"
                  onPress={() => onDelete(notice)}
                  disabled={deleting}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  style={styles.closeIconButton}
                >
                  {deleting ? (
                    <ActivityIndicator size="small" color={COLORS.red} />
                  ) : (
                    <VectorIcon
                      type="Feather"
                      name="trash-2"
                      size={wp(4.8)}
                      color={COLORS.red}
                    />
                  )}
                </TouchableOpacity>
              )}
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel="Close notice details"
                onPress={onClose}
                disabled={deleting}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                style={styles.closeIconButton}
              >
                <VectorIcon
                  type="Feather"
                  name="x"
                  size={wp(5)}
                  color={COLORS.darkText}
                />
              </TouchableOpacity>
            </View>
          </View>

          {loading ? (
            <View style={styles.centerState}>
              <ActivityIndicator size="small" color={COLORS.darkBtn} />
              <Text style={styles.stateText}>Loading notice...</Text>
            </View>
          ) : error ? (
            <View style={styles.centerState}>
              <VectorIcon
                type="Feather"
                name="alert-circle"
                size={wp(7)}
                color={COLORS.red}
              />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : notice ? (
            <ScrollView
              showsVerticalScrollIndicator={false}
              style={styles.scrollArea}
              contentContainerStyle={styles.scrollContent}
            >
              <View style={styles.badgesRow}>
                <View style={styles.categoryBadge}>
                  <Text style={styles.categoryBadgeText}>
                    {notice.categoryName}
                  </Text>
                </View>
                <View
                  style={[
                    styles.statusBadge,
                    { backgroundColor: statusBadge.bg },
                  ]}
                >
                  <Text
                    style={[
                      styles.statusBadgeText,
                      { color: statusBadge.text },
                    ]}
                  >
                    {statusBadge.label}
                  </Text>
                </View>
              </View>

              <Text style={styles.noticeTitle}>{notice.title}</Text>
              <Text style={styles.noticeMessage}>{notice.message}</Text>

              <View style={styles.metaCard}>
                <View style={styles.metaRow}>
                  <VectorIcon
                    type="Feather"
                    name="users"
                    size={wp(4)}
                    color={COLORS.textSecondary}
                  />
                  <Text style={styles.metaLabel}>Audience:</Text>
                  <Text style={styles.metaValue}>{audienceText}</Text>
                </View>

                {dateLabel ? (
                  <View style={styles.metaRow}>
                    <VectorIcon
                      type="Feather"
                      name="calendar"
                      size={wp(4)}
                      color={COLORS.textSecondary}
                    />
                    <Text style={styles.metaValue}>{dateLabel}</Text>
                  </View>
                ) : null}
              </View>

              {(notice.attachments?.length ?? 0) > 0 && (
                <View style={styles.attachmentsSection}>
                  <Text style={styles.attachmentsHeading}>Attachments</Text>
                  {(notice.attachments ?? []).map((url, index) => {
                    const isImage = IMAGE_EXTENSION_REGEX.test(url);
                    const fileName =
                      url.split('/').pop() || `Attachment_${index + 1}`;
                    return isImage ? (
                      <View key={`${url}-${index}`} style={styles.imageWrapper}>
                        <Image
                          source={{ uri: url }}
                          style={styles.attachmentImage}
                          resizeMode="cover"
                        />
                      </View>
                    ) : (
                      <View key={`${url}-${index}`} style={styles.fileChip}>
                        <VectorIcon
                          type="Feather"
                          name="file-text"
                          size={wp(4.2)}
                          color={COLORS.greenPrimary}
                        />
                        <Text style={styles.fileName} numberOfLines={1}>
                          {fileName}
                        </Text>
                      </View>
                    );
                  })}
                </View>
              )}
            </ScrollView>
          ) : null}

          {onEdit && notice && !loading && !error ? (
            <View style={styles.footerActionsRow}>
              <SubmitButton
                title="Close"
                variant="outline"
                onPress={onClose}
                containerStyle={styles.footerActionBtn}
              />
              <SubmitButton
                title="Edit"
                onPress={() => onEdit(notice)}
                containerStyle={styles.footerActionBtn}
              />
            </View>
          ) : (
            <SubmitButton
              title="Close"
              variant="outline"
              onPress={onClose}
              containerStyle={styles.closeBtnContainer}
            />
          )}
        </Pressable>
      </Pressable>
    </Modal>
  );
};

export default NoticeDetailModal;

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 15, 17, 0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    width: '100%',
    maxHeight: hp(82),
    backgroundColor: COLORS.white,
    borderTopLeftRadius: wp(6),
    borderTopRightRadius: wp(6),
    paddingHorizontal: wp(5.5),
    paddingTop: hp(2.4),
    paddingBottom: hp(3.2),
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: hp(1.6),
  },
  modalTitle: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.l2,
    color: COLORS.darkText,
  },
  closeIconButton: {
    padding: wp(1),
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(2),
  },
  centerState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: hp(6),
    gap: hp(1),
  },
  stateText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
  },
  errorText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.red,
    textAlign: 'center',
  },
  scrollArea: {
    flexGrow: 0,
  },
  scrollContent: {
    paddingBottom: hp(1),
  },
  badgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(2),
    marginBottom: hp(1.2),
  },
  categoryBadge: {
    backgroundColor: COLORS.approvalChipActiveBg,
    paddingHorizontal: wp(3),
    paddingVertical: hp(0.45),
    borderRadius: wp(4),
  },
  categoryBadgeText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.approvalChipActiveText,
  },
  statusBadge: {
    paddingHorizontal: wp(3),
    paddingVertical: hp(0.45),
    borderRadius: wp(4),
  },
  statusBadgeText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    textTransform: 'capitalize',
  },
  noticeTitle: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
    marginBottom: hp(0.8),
  },
  noticeMessage: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
    lineHeight: hp(2.4),
    marginBottom: hp(1.8),
  },
  metaCard: {
    backgroundColor: COLORS.lightGrey,
    borderRadius: wp(3),
    padding: wp(3.5),
    gap: hp(1),
    marginBottom: hp(1.8),
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(2),
    flexWrap: 'wrap',
  },
  metaLabel: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.darkText,
  },
  metaValue: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.textSecondary,
    flexShrink: 1,
  },
  attachmentsSection: {
    gap: hp(1),
    marginBottom: hp(1),
  },
  attachmentsHeading: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.darkText,
  },
  imageWrapper: {
    borderRadius: wp(3),
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  attachmentImage: {
    width: '100%',
    height: hp(20),
    backgroundColor: COLORS.lightGrey,
  },
  fileChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(2.5),
    paddingHorizontal: wp(3.5),
    paddingVertical: hp(1.1),
    borderRadius: wp(2.5),
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    backgroundColor: COLORS.white,
  },
  fileName: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.darkText,
    flex: 1,
  },
  closeBtnContainer: {
    paddingTop: hp(1.6),
  },
  footerActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(3),
    paddingTop: hp(1.6),
  },
  footerActionBtn: {
    flex: 1,
    paddingTop: 0,
  },
});
