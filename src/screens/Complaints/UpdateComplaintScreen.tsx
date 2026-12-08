import React, { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import {
  ComplaintDetailHeader,
  ComplaintTicketSummary,
  CreateExpenseModal,
  FloatingLabelInput,
  NotifyResidentCard,
} from '../../components/complaints';
import VectorIcon from '../../components/elements/VectorIcon';
import { SCREENPARAMS } from '../../navigations/types';
import { UPDATE_COMPLAINT_SCREEN } from '../../navigations/url';
import { useAppDispatch, useAppSelector } from '../../stores/hooks';
import {
  fetchComplaints,
  fetchComplaintSummary,
  updateComplaint,
} from './Services/ComplaintsSlices';
import { selectUpdateComplaintLoading } from './Services/ComplaintsSelectors';
import { showToast } from '../../services/helper';
import ImagePickerModal, { PickedImage } from '../../utils/ImagePickerModal';

type RouteProps = RouteProp<SCREENPARAMS, typeof UPDATE_COMPLAINT_SCREEN>;

const STATUS_OPTIONS = [
  {
    id: 'in_progress',
    title: 'In progress',
    description: 'Work has started and is ongoing.',
  },
  {
    id: 'resolved',
    title: 'Resolved',
    description: 'The complaint has been completed.',
  },
  {
    id: 'on_hold',
    title: 'Needs more time',
    description: 'More time is required to complete the work.',
  },
];

const UpdateComplaintScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<RouteProps>();
  const dispatch = useAppDispatch();
  const item = route.params?.item;
  const updating = useAppSelector(selectUpdateComplaintLoading);

  const ticketId = item?.ticketId ?? '#CMP-1024';
  const title = item?.title ?? 'Lift not working';
  const subtitle = item
    ? `${item.category} · ${item.location} · Flat ${item.flat}`
    : 'Lift · Tower B · Flat B-302';

  const [selectedStatus, setSelectedStatus] = useState<string>(
    item?.statusVariant === 'resolved' ? 'resolved' : 'in_progress',
  );
  const [note, setNote] = useState('');
  const [cost, setCost] = useState('');
  const [notifyResident, setNotifyResident] = useState(true);
  const [proofMedia, setProofMedia] = useState<PickedImage[]>([]);
  const [isPickerVisible, setIsPickerVisible] = useState(false);
  const [isExpenseModalVisible, setIsExpenseModalVisible] = useState(false);

  const handleUploadPress = () => {
    setIsPickerVisible(true);
  };

  const handleImagePicked = (image: PickedImage) => {
    setProofMedia((prev) => [...prev, image]);
  };

  const handleRemoveMedia = (index: number) => {
    setProofMedia((prev) => prev.filter((_, idx) => idx !== index));
  };

  const submitComplaintUpdate = async (costValue?: number) => {
    if (updating || !item?.id) return;

    try {
      const result = await dispatch(
        updateComplaint({
          complaintId: item.id,
          status: selectedStatus,
          note: note.trim() || undefined,
          proofPhotosVideos:
            proofMedia.length > 0
              ? proofMedia.map((media) => media.uri)
              : undefined,
          cost: costValue,
          notifyResident,
        }),
      ).unwrap();

      showToast({
        type: 'success',
        title: result?.message || `${ticketId} status has been updated`,
      });
      dispatch(fetchComplaintSummary(item.id));
      dispatch(fetchComplaints({ page: 1, limit: 10 }));
      navigation.goBack();
    } catch (err: any) {
      showToast({
        type: 'error',
        title: typeof err === 'string' ? err : 'Failed to update complaint',
      });
    }
  };

  const handleSaveUpdate = async () => {
    if (updating) return;

    if (!item?.id) {
      showToast({
        type: 'error',
        title: 'Complaint ID is missing',
      });
      return;
    }

    const trimmedCost = cost.trim();
    if (trimmedCost.length > 0) {
      const parsedCost = Number(trimmedCost);
      if (Number.isNaN(parsedCost) || parsedCost < 0) {
        showToast({
          type: 'error',
          title: 'Please enter a valid cost',
        });
        return;
      }
      setIsExpenseModalVisible(true);
      return;
    }

    await submitComplaintUpdate();
  };

  const handleCreateExpense = async () => {
    setIsExpenseModalVisible(false);
    const parsedCost = Number(cost.trim());
    await submitComplaintUpdate(
      Number.isNaN(parsedCost) ? undefined : parsedCost,
    );
  };

  const handleSkipExpense = async () => {
    setIsExpenseModalVisible(false);
    await submitComplaintUpdate();
  };

  return (
    <View style={styles.screen}>
      <StatusBar
        barStyle="dark-content"
        {...(Platform.OS === 'android'
          ? { backgroundColor: COLORS.white }
          : {})}
      />

      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? hp(2) : 0}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
        <ComplaintDetailHeader
          title="Update complaint"
          onBackPress={() => navigation.goBack()}
        />

        <ComplaintTicketSummary
          ticketId={ticketId}
          title={title}
          subtitle={subtitle}
          statusText={item?.statusLabel ?? 'In progress'}
          statusColor={
            item?.statusVariant === 'resolved'
              ? COLORS.badgeGreenText
              : item?.statusVariant === 'overdue'
              ? COLORS.badgeUrgentText
              : COLORS.ownerWaitingText
          }
          containerStyle={styles.summarySpacing}
        />

        {/* Status* */}
        <Text style={styles.sectionLabel}>Status*</Text>
        <View style={styles.statusList}>
          {STATUS_OPTIONS.map((opt) => {
            const isSelected = selectedStatus === opt.id;
            return (
              <TouchableOpacity
                key={opt.id}
                activeOpacity={0.8}
                onPress={() => setSelectedStatus(opt.id)}
                style={[
                  styles.statusCard,
                  isSelected
                    ? styles.statusCardSelected
                    : styles.statusCardDefault,
                ]}
              >
                <Text style={styles.statusTitle}>{opt.title}</Text>
                <Text style={styles.statusDescription}>{opt.description}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Note to assignee */}
        <FloatingLabelInput
          label="Note to assignee"
          value={note}
          onChangeText={setNote}
          placeholder="What needs to be done"
          multiline
          containerStyle={styles.fieldSpacing}
        />

        {/* Proof Photos / Videos */}
        <Text style={styles.sectionLabel}>Proof Photos / Videos</Text>
        <TouchableOpacity
          activeOpacity={0.75}
          onPress={handleUploadPress}
          style={styles.uploadBox}
        >
          <VectorIcon
            type="Feather"
            name="upload"
            size={wp(5.5)}
            color={COLORS.darkText}
          />
          <Text style={styles.uploadTitle}>Upload Photos / Videos</Text>
          <Text style={styles.uploadSubtitle}>Recommended under 10 mb</Text>
        </TouchableOpacity>
        {proofMedia.length > 0 && (
          <View style={styles.mediaPreviewRow}>
            {proofMedia.map((media, index) => (
              <View key={`${media.uri}-${index}`} style={styles.mediaPreviewItem}>
                <Image
                  source={{ uri: media.uri }}
                  style={styles.mediaThumbnail}
                />
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => handleRemoveMedia(index)}
                  style={styles.removeMediaBtn}
                >
                  <VectorIcon
                    type="Feather"
                    name="x"
                    size={wp(3.2)}
                    color={COLORS.white}
                  />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}

        {/* Cost (optional) */}
        <FloatingLabelInput
          label="Cost (optional)"
          value={cost}
          onChangeText={setCost}
          placeholder="Enter cost"
          prefix="₹"
          keyboardType="numeric"
          containerStyle={styles.fieldSpacing}
        />

        {/* Notify the resident */}
        <NotifyResidentCard
          enabled={notifyResident}
          onToggle={() => setNotifyResident((prev) => !prev)}
          containerStyle={styles.fieldSpacing}
        />

        {/* Save update CTA */}
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Save update"
          activeOpacity={0.8}
          disabled={updating}
          onPress={handleSaveUpdate}
          style={[styles.primaryBtn, updating && styles.primaryBtnDisabled]}
        >
          {updating ? (
            <ActivityIndicator size="small" color={COLORS.white} />
          ) : (
            <Text style={styles.primaryBtnText}>Save update</Text>
          )}
        </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>

      <ImagePickerModal
        visible={isPickerVisible}
        onClose={() => setIsPickerVisible(false)}
        onImagePicked={handleImagePicked}
        title="Upload Proof"
        cameraOptions={{ mediaType: 'mixed', cameraType: 'back' }}
        galleryOptions={{ mediaType: 'mixed' }}
      />

      <CreateExpenseModal
        visible={isExpenseModalVisible}
        amount={cost}
        onCreateExpense={handleCreateExpense}
        onSkip={handleSkipExpense}
      />
    </View>
  );
};

export default UpdateComplaintScreen;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: wp(5),
    paddingTop: Platform.OS === 'ios' ? hp(1) : hp(2),
    paddingBottom: hp(5),
  },
  summarySpacing: {
    marginTop: hp(1.2),
  },
  sectionLabel: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.tiny,
    color: COLORS.darkText,
    marginTop: hp(2.2),
    marginBottom: hp(1.2),
  },
  statusList: {
    gap: hp(1.4),
  },
  statusCard: {
    borderRadius: wp(4),
    borderWidth: 1,
    paddingHorizontal: wp(4.5),
    paddingVertical: hp(1.8),
  },
  statusCardSelected: {
    borderColor: COLORS.badgeGreenText,
    backgroundColor: COLORS.applicantMintEnd,
  },
  statusCardDefault: {
    borderColor: COLORS.cardBorder,
    backgroundColor: COLORS.white,
  },
  statusTitle: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
  },
  statusDescription: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
    marginTop: hp(0.4),
  },
  fieldSpacing: {
    marginTop: hp(2.2),
  },
  uploadBox: {
    width: '100%',
    borderRadius: wp(4),
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    backgroundColor: COLORS.white,
    paddingVertical: hp(2.5),
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadTitle: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.tiny,
    color: COLORS.darkText,
    marginTop: hp(1),
  },
  uploadSubtitle: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.placeholder,
    marginTop: hp(0.3),
  },
  mediaPreviewRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: wp(2.5),
    marginTop: hp(1.4),
  },
  mediaPreviewItem: {
    position: 'relative',
    width: wp(18),
    height: wp(18),
    borderRadius: wp(2.5),
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  mediaThumbnail: {
    width: '100%',
    height: '100%',
  },
  removeMediaBtn: {
    position: 'absolute',
    top: wp(1),
    right: wp(1),
    width: wp(5),
    height: wp(5),
    borderRadius: wp(2.5),
    backgroundColor: COLORS.darkBtn,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtn: {
    width: '100%',
    height: hp(5.8),
    borderRadius: wp(3.5),
    backgroundColor: COLORS.darkBtn,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: hp(3),
  },
  primaryBtnDisabled: {
    opacity: 0.7,
  },
  primaryBtnText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.white,
  },
});
