import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  Platform,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  useFocusEffect,
  useNavigation,
  useRoute,
  RouteProp,
} from '@react-navigation/native';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import {
  ResidentRequestHeader,
  ApplicantSummaryCard,
  DetailKeyValueRow,
  SubmittedDocumentCard,
  ApprovalDetailActionButtons,
  ApproveRequestModal,
} from '../../components/approvals';
import VectorIcon from '../../components/elements/VectorIcon';
import { SCREENPARAMS } from '../../navigations/types';
import {
  VENDOR_REQUEST_DETAIL_SCREEN,
  REQUEST_MORE_INFO_SCREEN,
} from '../../navigations/url';
import { useAppDispatch, useAppSelector } from '../../stores/hooks';
import {
  clearSelectedVendorDetail,
  fetchVendorRequestDetail,
  performVendorRequestAction,
} from './Services/ApprovalsSlices';
import {
  selectVendorActionLoading,
  selectVendorRequestDetail,
  selectVendorRequestDetailLoading,
} from './Services/ApprovalsSelectors';
import { selectProfile } from '../Onboarding/Services/Auth.selector';
import { showToast } from '../../services/helper';

type RouteProps = RouteProp<SCREENPARAMS, typeof VENDOR_REQUEST_DETAIL_SCREEN>;

const formatDocumentType = (docType?: string | null): string => {
  if (!docType) return 'Document';
  const normalized = docType.trim().toLowerCase();
  if (normalized === 'pan' || normalized === 'gst') {
    return normalized.toUpperCase();
  }
  return docType
    .replace(/_/g, ' ')
    .replace(/\b\w/g, char => char.toUpperCase());
};

const formatStatusLabel = (status?: string | null): string => {
  if (!status) return 'Pending verification';
  return status.replace(/_/g, ' ').replace(/\b\w/g, char => char.toUpperCase());
};

const VendorRequestDetailScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<RouteProps>();
  const dispatch = useAppDispatch();

  const item = route.params?.item;
  const merchantId =
    route.params?.merchantId ??
    item?.merchantId ??
    (item?.id ? String(item.id).replace(/^vendor-/, '') : undefined);

  const detail = useAppSelector(selectVendorRequestDetail);
  const detailLoading = useAppSelector(selectVendorRequestDetailLoading);
  const actionLoading = useAppSelector(selectVendorActionLoading);
  const profile = useAppSelector(selectProfile);
  const requestId = item?.requestId ?? detail?.id ?? merchantId;
  const reviewedBy = profile?.id ?? 1;

  const [isApproveModalVisible, setIsApproveModalVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<{
    title: string;
    url: string;
  } | null>(null);

  const handleRefresh = useCallback(async () => {
    if (!merchantId) {
      return;
    }
    setRefreshing(true);
    try {
      await dispatch(fetchVendorRequestDetail(merchantId));
    } finally {
      setRefreshing(false);
    }
  }, [dispatch, merchantId]);

  useFocusEffect(
    useCallback(() => {
      if (merchantId) {
        dispatch(fetchVendorRequestDetail(merchantId));
      }
    }, [dispatch, merchantId]),
  );

  useEffect(() => {
    return () => {
      dispatch(clearSelectedVendorDetail());
    };
  }, [dispatch]);

  const businessDetails = detail?.business_details;
  const vendorName =
    businessDetails?.shop_name ||
    detail?.shopName ||
    detail?.shop_name ||
    detail?.businessName ||
    detail?.business_name ||
    detail?.fullName ||
    detail?.full_name ||
    item?.shopName ||
    item?.title ||
    'Vendor';
  const ownerName =
    detail?.ownerName ||
    detail?.owner_name ||
    detail?.fullName ||
    detail?.full_name ||
    item?.title ||
    '-';
  const merchantCode =
    detail?.merchant_code || detail?.merchantCode || item?.merchantCode || '-';
  const mobileNumber = detail?.mobile || item?.phoneNumber || '-';
  const alternateMobile = detail?.alternate_mobile || '-';
  const email = detail?.email || businessDetails?.business_email || '-';
  const categoryName =
    detail?.business_type ||
    detail?.businessType ||
    detail?.serviceType ||
    detail?.service_type ||
    item?.serviceType ||
    item?.businessType ||
    item?.subtitle ||
    '-';
  const rawStatus = (
    detail?.verification_status ||
    detail?.status ||
    item?.status ||
    ''
  )
    .trim()
    .toLowerCase();
  const isAlreadyDecided = rawStatus === 'approved' || rawStatus === 'rejected';
  const statusLabel = formatStatusLabel(rawStatus || undefined);
  const avatarUrl =
    detail?.profile_photo_url ||
    detail?.profilePhotoUrl ||
    detail?.profileImage ||
    item?.profileImage ||
    undefined;
  const ratingRaw =
    detail?.rating ?? detail?.averageRating ?? detail?.average_rating;
  const ratingText =
    ratingRaw !== null && ratingRaw !== undefined && String(ratingRaw).trim()
      ? String(ratingRaw)
      : '-';

  const documents = Array.isArray(detail?.documents) ? detail.documents : [];

  const handleBack = () => {
    navigation.goBack();
  };

  const handleViewDoc = (docName: string, docUrl?: string | null) => {
    if (docUrl) {
      setPreviewDoc({ title: docName, url: docUrl });
      return;
    }
    Alert.alert('Document Preview', `${docName} is not available.`);
  };

  const handleEditTowers = () => {
    Alert.alert('Towers Requested', 'Select towers permitted for this vendor.');
  };

  const handleApprove = () => {
    if (actionLoading) return;
    setIsApproveModalVisible(true);
  };

  const handleConfirmApproval = async () => {
    if (!requestId) {
      showToast({
        type: 'error',
        title: 'Missing vendor request ID',
      });
      return;
    }

    setIsApproveModalVisible(false);
    try {
      const res = await dispatch(
        performVendorRequestAction({
          requestId,
          action: 'approve',
          reviewedBy,
        }),
      ).unwrap();
      showToast({
        type: 'success',
        title: res.message || `${vendorName} has been approved successfully.`,
      });
      if (merchantId) {
        dispatch(fetchVendorRequestDetail(merchantId));
      }
    } catch (err: any) {
      showToast({
        type: 'error',
        title:
          typeof err === 'string' ? err : 'Failed to approve vendor request',
      });
    }
  };

  const handleReject = () => {
    navigation.navigate(REQUEST_MORE_INFO_SCREEN, {
      item,
      mode: 'reject',
      title: 'Reject Vendor',
      buttonLabel: 'Reject',
    });
  };

  return (
    <View style={styles.screen}>
      <StatusBar
        barStyle="dark-content"
        {...(Platform.OS === 'android'
          ? { backgroundColor: COLORS.white }
          : {})}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[COLORS.greenPrimary]}
            tintColor={COLORS.greenPrimary}
          />
        }
      >
        {/* Header */}
        <ResidentRequestHeader
          title="Vendor request"
          onBackPress={handleBack}
        />

        {detailLoading && !detail ? (
          <View style={styles.loaderContainer}>
            <ActivityIndicator size="large" color={COLORS.greenPrimary} />
          </View>
        ) : (
          <>
            {/* Top Summary Card */}
            <ApplicantSummaryCard
              name={vendorName}
              role={categoryName}
              status={statusLabel}
              imageUrl={avatarUrl}
              containerStyle={styles.topCard}
            />

            {/* Section 1: Business Details */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Business Details</Text>
              <View style={styles.sectionBody}>
                <DetailKeyValueRow label="Merchant code" value={merchantCode} />
                <DetailKeyValueRow label="Owner" value={ownerName} />
                <DetailKeyValueRow label="Mobile" value={mobileNumber} />
                {alternateMobile !== '-' ? (
                  <DetailKeyValueRow
                    label="Alternate mobile"
                    value={alternateMobile}
                  />
                ) : null}
                {email !== '-' ? (
                  <DetailKeyValueRow label="Email" value={email} />
                ) : null}
                <DetailKeyValueRow label="Category" value={categoryName} />
                {businessDetails?.shop_name ? (
                  <DetailKeyValueRow
                    label="Shop name"
                    value={businessDetails.shop_name}
                  />
                ) : null}
                {businessDetails?.business_address ? (
                  <DetailKeyValueRow
                    label="Business address"
                    value={businessDetails.business_address}
                  />
                ) : null}
                {businessDetails?.gst_number ? (
                  <DetailKeyValueRow
                    label="GST number"
                    value={businessDetails.gst_number}
                  />
                ) : null}
                {businessDetails?.registration_number ? (
                  <DetailKeyValueRow
                    label="Registration number"
                    value={businessDetails.registration_number}
                  />
                ) : null}
              </View>
            </View>

            {/* Section 2: Verification Documents */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Verification Documents</Text>
              <View style={styles.sectionBody}>
                {documents.length === 0 ? (
                  <Text style={styles.emptyDocsText}>
                    No documents uploaded
                  </Text>
                ) : (
                  documents.map(doc => {
                    const docTitle = formatDocumentType(doc.document_type);
                    if (!doc.file_url) {
                      return (
                        <View key={String(doc.id)} style={styles.missingDocRow}>
                          <View style={styles.circlePlaceholder} />
                          <View style={styles.docInfo}>
                            <Text style={styles.docTitle}>{docTitle}</Text>
                            <Text style={styles.docSubtitle}>
                              Document not uploaded
                            </Text>
                          </View>
                          <View style={styles.missingBadge}>
                            <Text style={styles.missingBadgeText}>Missing</Text>
                          </View>
                        </View>
                      );
                    }
                    return (
                      <SubmittedDocumentCard
                        key={String(doc.id)}
                        title={docTitle}
                        imageUrl={doc.file_url}
                        subtitle={
                          doc.verification_status
                            ? `Status: ${formatStatusLabel(
                                doc.verification_status,
                              )}`
                            : 'Tap to view securely'
                        }
                        onViewPress={() =>
                          handleViewDoc(docTitle, doc.file_url)
                        }
                      />
                    );
                  })
                )}
              </View>
            </View>
          </>
        )}
      </ScrollView>

      {/* Fixed Bottom Action Buttons */}
      {!(detailLoading && !detail) && !isAlreadyDecided ? (
        <View style={styles.footerContainer}>
          <ApprovalDetailActionButtons
            approveLabel="Approve"
            rejectLabel="Reject"
            onApprove={handleApprove}
            onReject={handleReject}
            containerStyle={styles.footerButtons}
          />
        </View>
      ) : null}

      {/* Confirmation Modal for Approve Request */}
      <ApproveRequestModal
        visible={isApproveModalVisible}
        title="Approve vendor request?"
        description={`You are approving ${vendorName} for ${categoryName}.`}
        subNote="The vendor will receive access and a notification."
        onConfirm={handleConfirmApproval}
        onCancel={() => setIsApproveModalVisible(false)}
      />

      {/* In-screen Document Image Preview Modal */}
      <Modal
        visible={Boolean(previewDoc)}
        transparent
        animationType="fade"
        onRequestClose={() => setPreviewDoc(null)}
      >
        <View style={styles.previewOverlay}>
          <View style={styles.previewHeader}>
            <Text style={styles.previewTitle} numberOfLines={1}>
              {previewDoc?.title}
            </Text>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Close document preview"
              onPress={() => setPreviewDoc(null)}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              style={styles.previewCloseButton}
            >
              <VectorIcon
                type="Feather"
                name="x"
                size={wp(6)}
                color={COLORS.white}
              />
            </TouchableOpacity>
          </View>
          <View style={styles.previewImageContainer}>
            {previewDoc?.url ? (
              <Image
                source={{ uri: previewDoc.url }}
                style={styles.previewImage}
                resizeMode="contain"
              />
            ) : null}
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default VendorRequestDetailScreen;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  scrollContent: {
    paddingHorizontal: wp(5),
    paddingTop: Platform.OS === 'ios' ? hp(1) : 0,
    paddingBottom: hp(3),
  },
  footerContainer: {
    paddingHorizontal: wp(5),
    paddingTop: hp(1.2),
    paddingBottom: hp(3),
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.cardBorder,
  },
  footerButtons: {
    marginTop: 0,
    paddingBottom: 0,
  },
  topCard: {
    marginTop: hp(1.5),
  },
  loaderContainer: {
    paddingVertical: hp(12),
    alignItems: 'center',
    justifyContent: 'center',
  },
  section: {
    marginTop: hp(2.2),
  },
  sectionTitle: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.minSmall,
    color: COLORS.darkText,
    marginBottom: hp(0.6),
  },
  sectionBody: {
    width: '100%',
  },
  emptyDocsText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.tiny,
    color: COLORS.textSecondary,
    paddingVertical: hp(1),
  },
  missingDocRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: hp(1),
  },
  circlePlaceholder: {
    width: wp(9.5),
    height: wp(9.5),
    borderRadius: wp(4.75),
    backgroundColor: COLORS.avatarBg,
    marginRight: wp(3),
  },
  docInfo: {
    flex: 1,
  },
  docTitle: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.tiny,
    color: COLORS.darkText,
  },
  docSubtitle: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
    marginTop: hp(0.2),
  },
  missingBadge: {
    backgroundColor: COLORS.ownerWaitingBg,
    paddingHorizontal: wp(3),
    paddingVertical: hp(0.4),
    borderRadius: wp(3),
  },
  missingBadgeText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.ownerWaitingText,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: hp(0.4),
  },
  starIcon: {
    marginRight: wp(2),
  },
  ratingValueText: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
  },
  ratingOutOfText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.minTiny,
    color: COLORS.textSecondary,
  },
  ratingSubtitleText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
    marginTop: hp(0.4),
  },
  previewOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.92)',
    paddingTop: hp(6),
    paddingBottom: hp(4),
    paddingHorizontal: wp(4),
  },
  previewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: hp(2),
  },
  previewTitle: {
    flex: 1,
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.white,
    marginRight: wp(3),
  },
  previewCloseButton: {
    padding: wp(1),
  },
  previewImageContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
});
