import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import { DetailKeyValueRow } from '../../components/approvals';
import {
  ComplaintCommentItem,
  ComplaintCommentsSection,
  ComplaintDetailActionButtons,
  ComplaintDetailHeader,
  ComplaintSlaSection,
  ComplaintTimelineCard,
} from '../../components/complaints';
import { SCREENPARAMS } from '../../navigations/types';
import {
  ASSIGN_COMPLAINT_SCREEN,
  COMPLAINT_DETAIL_SCREEN,
  UPDATE_COMPLAINT_SCREEN,
} from '../../navigations/url';
import { useAppDispatch, useAppSelector } from '../../stores/hooks';
import {
  addComplaintNote,
  clearSelectedComplaint,
  closeComplaint,
  fetchComplaints,
  fetchComplaintSummary,
} from './Services/ComplaintsSlices';
import {
  selectAddNoteLoading,
  selectCloseComplaintLoading,
  selectComplaintDetailError,
  selectComplaintDetailLoading,
  selectSelectedComplaint,
} from './Services/ComplaintsSelectors';
import { showToast } from '../../services/helper';

type RouteProps = RouteProp<SCREENPARAMS, typeof COMPLAINT_DETAIL_SCREEN>;

const ComplaintDetailScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<RouteProps>();
  const dispatch = useAppDispatch();
  const insets = useSafeAreaInsets();

  const routeItem = route.params?.item;
  const complaintId = routeItem?.id;

  const selectedComplaint = useAppSelector(selectSelectedComplaint);
  const detailLoading = useAppSelector(selectComplaintDetailLoading);
  const detailError = useAppSelector(selectComplaintDetailError);
  const closing = useAppSelector(selectCloseComplaintLoading);
  const addingNote = useAppSelector(selectAddNoteLoading);

  const complaint =
    selectedComplaint && (!complaintId || selectedComplaint.id === complaintId)
      ? selectedComplaint
      : routeItem;

  const [comments, setComments] = useState<ComplaintCommentItem[]>(
    complaint?.comments ?? [],
  );
  const scrollViewRef = useRef<any>(null);

  const handleComposerFocus = useCallback(() => {
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 150);
  }, []);

  useEffect(() => {
    if (complaintId) {
      dispatch(fetchComplaintSummary(complaintId));
    }
    return () => {
      dispatch(clearSelectedComplaint());
    };
  }, [complaintId, dispatch]);

  useEffect(() => {
    setComments(complaint?.comments ?? []);
  }, [complaint?.comments]);

  const handleRefresh = useCallback(() => {
    if (complaintId) {
      dispatch(fetchComplaintSummary(complaintId));
    }
  }, [complaintId, dispatch]);

  const handleAddComment = async (
    type: 'internal' | 'resident',
    message: string,
  ): Promise<boolean> => {
    if (type === 'internal') {
      if (!complaint?.id) {
        showToast({
          type: 'error',
          title: 'Complaint ID is missing',
        });
        return false;
      }

      try {
        await dispatch(
          addComplaintNote({
            complaintId: complaint.id,
            note: message,
          }),
        ).unwrap();

        const newComment: ComplaintCommentItem = {
          id: `c-${Date.now()}`,
          type,
          author: 'You (President)',
          timestamp: 'Just now',
          message,
        };
        setComments(prev => [...prev, newComment]);
        showToast({
          type: 'success',
          title: 'Note added successfully',
        });
        dispatch(fetchComplaintSummary(complaint.id));
        return true;
      } catch (err: any) {
        showToast({
          type: 'error',
          title: typeof err === 'string' ? err : 'Failed to add note',
        });
        return false;
      }
    }

    showToast({
      type: 'info',
      title: 'Reply to resident is not available yet',
    });
    return false;
  };

  const handleMediaPress = (index: number) => {
    if (!complaint) return;
    Alert.alert(
      'Attachment Preview',
      `Viewing attachment ${index + 1} for ${complaint.ticketId}`,
    );
  };

  const handleAssign = () => {
    if (!complaint) return;
    navigation.navigate(ASSIGN_COMPLAINT_SCREEN, { item: complaint });
  };

  const handleUpdateStatus = () => {
    if (!complaint) return;
    navigation.navigate(UPDATE_COMPLAINT_SCREEN, { item: complaint });
  };

  const handleEscalate = () => {
    if (!complaint) return;
    Alert.alert(
      'Escalate Complaint',
      `Escalate ${complaint.ticketId} to Managing Committee?`,
    );
  };

  const handleMergeDuplicate = () => {
    if (!complaint) return;
    Alert.alert(
      'Merge Duplicate',
      `Select a duplicate complaint to merge with ${complaint.ticketId}.`,
    );
  };

  const handleCloseComplaint = () => {
    if (closing) return;
    if (!complaint?.id) {
      showToast({
        type: 'error',
        title: 'Complaint ID is missing',
      });
      return;
    }
    Alert.alert(
      'Close Complaint',
      `Are you sure you want to close ${complaint.ticketId}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Close',
          style: 'destructive',
          onPress: async () => {
            try {
              const result = await dispatch(
                closeComplaint(complaint.id),
              ).unwrap();
              showToast({
                type: 'success',
                title: result?.message || 'Complaint closed successfully',
              });
              dispatch(fetchComplaintSummary(complaint.id));
              dispatch(fetchComplaints({ page: 1, limit: 10 }));
              navigation.goBack();
            } catch (err: any) {
              showToast({
                type: 'error',
                title:
                  typeof err === 'string' ? err : 'Failed to close complaint',
              });
            }
          },
        },
      ],
    );
  };

  const mediaSlots = Array.from(
    { length: Math.max(complaint?.mediaCount ?? 0, 0) },
    (_, i) => i,
  );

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
          ref={scrollViewRef}
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl
              refreshing={detailLoading}
              onRefresh={handleRefresh}
              tintColor={COLORS.primary}
            />
          }
        >
          {/* Top Back Header */}
          <ComplaintDetailHeader
            title="Complaint details"
            onBackPress={() => navigation.goBack()}
          />

          {detailLoading && !selectedComplaint && (
            <View style={styles.loadingRow}>
              <ActivityIndicator size="small" color={COLORS.primary} />
              <Text style={styles.loadingText}>Loading latest details...</Text>
            </View>
          )}

          {detailError && !selectedComplaint ? (
            <Text style={styles.errorText}>{detailError}</Text>
          ) : null}

          {complaint ? (
            <>
              {/* Ticket Summary */}
              <View style={styles.summarySection}>
            <View style={styles.ticketRow}>
              <Text style={styles.ticketIdText}>{complaint.ticketId}</Text>
              {complaint.overdueLabel ? (
                <Text style={styles.overdueText}>{complaint.overdueLabel}</Text>
              ) : null}
            </View>
            <Text style={styles.titleText}>{complaint.title}</Text>
            <Text style={styles.subtitleText}>
              {complaint.category} · {complaint.location} · Flat{' '}
              {complaint.flat}
            </Text>
          </View>

          {/* Complaint Details & Media */}
          <View style={styles.detailsSection}>
            <Text style={styles.sectionLabel}>Complaint Details</Text>
            <Text style={styles.descriptionText}>{complaint.description}</Text>

            {mediaSlots.length > 0 && (
              <View style={styles.mediaRow}>
                {mediaSlots.map(slot => {
                  const attachmentUri = complaint.attachments?.[slot];
                  return (
                    <TouchableOpacity
                      key={slot}
                      activeOpacity={0.75}
                      onPress={() => handleMediaPress(slot)}
                      style={styles.mediaThumb}
                    >
                      {attachmentUri ? (
                        <Image
                          source={{ uri: attachmentUri }}
                          style={styles.mediaThumbImage}
                          resizeMode="cover"
                        />
                      ) : null}
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}
          </View>

          <View style={styles.dashedDivider} />

          {/* Metadata Key-Value Rows */}
          <View style={styles.metaSection}>
            <DetailKeyValueRow label="Category" value={complaint.category} />
            <DetailKeyValueRow label="Location" value={complaint.location} />
            <DetailKeyValueRow
              label="Reported by"
              value={complaint.reportedBy}
            />
            <DetailKeyValueRow
              label="Assigned to"
              value={complaint.assignedTo}
            />
            <DetailKeyValueRow label="Flat" value={complaint.flat} />
            <DetailKeyValueRow
              label="Visibility"
              value={complaint.visibility}
            />
            <DetailKeyValueRow
              label="Upvotes"
              value={String(complaint.upvotes)}
            />
          </View>

          {/* SLA Progress */}
          <ComplaintSlaSection
            metrics={complaint.slaMetrics}
            containerStyle={styles.sectionSpacing}
          />

          {/* Complaint Timeline */}
          <ComplaintTimelineCard
            steps={complaint.timeline}
            containerStyle={styles.sectionSpacing}
          />

          {/* Comments */}
          <ComplaintCommentsSection
            comments={comments}
            onAddComment={handleAddComment}
            onComposerFocus={handleComposerFocus}
            submitting={addingNote}
            containerStyle={styles.sectionSpacing}
          />
            </>
          ) : null}
        </ScrollView>

        {/* Bottom Action Buttons */}
        {complaint ? (
          <ComplaintDetailActionButtons
            onAssign={handleAssign}
            onUpdateStatus={handleUpdateStatus}
            onEscalate={handleEscalate}
            onMergeDuplicate={handleMergeDuplicate}
            onCloseComplaint={handleCloseComplaint}
            closing={closing}
            availableActions={complaint.availableActions}
            containerStyle={[
              styles.bottomActions,
              { paddingBottom: Math.max(insets.bottom, hp(2)) },
            ]}
          />
        ) : null}
      </KeyboardAvoidingView>
    </View>
  );
};

export default ComplaintDetailScreen;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  keyboardView: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: wp(5),
    paddingTop: Platform.OS === 'ios' ? hp(1) : 0,
    paddingBottom: hp(2.5),
  },
  bottomActions: {
    marginTop: 0,
    paddingHorizontal: wp(5),
    paddingTop: hp(1.4),
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.cardBorder,
  },
  summarySection: {
    marginTop: hp(1.2),
  },
  ticketRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: hp(0.8),
  },
  ticketIdText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.darkText,
  },
  overdueText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.badgeUrgentText,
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
    marginTop: hp(0.3),
  },
  detailsSection: {
    marginTop: hp(2.4),
  },
  sectionLabel: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
    marginBottom: hp(0.8),
  },
  descriptionText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.minTiny,
    color: COLORS.darkText,
    lineHeight: FONTSIZE.minTiny * 1.45,
  },
  mediaRow: {
    flexDirection: 'row',
    gap: wp(3),
    marginTop: hp(1.6),
  },
  mediaThumb: {
    width: wp(17),
    height: wp(17),
    borderRadius: wp(3),
    backgroundColor: COLORS.avatarBg,
    overflow: 'hidden',
  },
  mediaThumbImage: {
    width: '100%',
    height: '100%',
  },
  dashedDivider: {
    borderBottomWidth: 1,
    borderStyle: 'dashed',
    borderColor: COLORS.dashedBorder,
    marginVertical: hp(2),
  },
  metaSection: {
    width: '100%',
  },
  sectionSpacing: {
    marginTop: hp(2.4),
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(2),
    marginTop: hp(1),
  },
  loadingText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
  },
  errorText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.badgeUrgentText,
    marginTop: hp(0.8),
  },
});
