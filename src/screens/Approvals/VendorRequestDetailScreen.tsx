import React, { useCallback, useEffect, useState } from 'react';
import {
  StyleSheet,
  View,
  ScrollView,
  StatusBar,
  Platform,
  Alert,
  Text,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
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
  fetchApprovals,
  fetchVendorDetail,
  updateApprovalStatus,
} from './Services/Approvals.slices';
import {
  selectApprovalDetailLoading,
  selectApprovalUpdatingStatus,
  selectSelectedVendorDetail,
} from './Services/Approvals.selectors';
import { showToast } from '../../services/helper';

type RouteProps = RouteProp<
  SCREENPARAMS,
  typeof VENDOR_REQUEST_DETAIL_SCREEN
>;

const VendorRequestDetailScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<RouteProps>();
  const dispatch = useAppDispatch();

  const item = route.params?.item;
  const approvalId = item?.id;

  const loading = useAppSelector(selectApprovalDetailLoading);
  const updatingStatus = useAppSelector(selectApprovalUpdatingStatus);
  const detail = useAppSelector(selectSelectedVendorDetail);

  const [isApproveModalVisible, setIsApproveModalVisible] = useState(false);

  useEffect(() => {
    if (approvalId) {
      dispatch(fetchVendorDetail(approvalId));
    }
    return () => {
      dispatch(clearSelectedVendorDetail());
    };
  }, [approvalId, dispatch]);

  const handleRefresh = useCallback(() => {
    if (approvalId) {
      dispatch(fetchVendorDetail(approvalId));
    }
  }, [approvalId, dispatch]);

  const vendorName =
    detail?.vendorInformation?.vendorName ||
    detail?.businessDetails?.businessName ||
    item?.title ||
    'CleanPro Services';
  const categoryName =
    detail?.vendorInformation?.businessDescription ||
    'Housekeeping and cleaning';
  const vendorType =
    detail?.vendorInformation?.vendorType || 'Registered vendor';
  const businessName =
    detail?.businessDetails?.businessName || vendorName;
  const ownerName = detail?.businessDetails?.owner || 'Amit Verma';
  const categoriesText =
    detail?.businessDetails?.categories?.length
      ? detail.businessDetails.categories.join(', ')
      : 'Housekeeping';
  const yearsInBusiness =
    detail?.businessDetails?.yearsInBusiness !== undefined
      ? `${detail.businessDetails.yearsInBusiness} years`
      : '5 years';
  const verificationDocuments = detail?.verificationDocuments ?? [];
  const requestedTowers = detail?.requestedTowers ?? [];
  const ratingValue = detail?.vendorRating?.rating ?? 4.8;
  const ratingTotal = detail?.vendorRating?.totalRating ?? 5;
  const ratingDescription =
    detail?.vendorRating?.description || 'Average rating from other societies';
  const requestStatus = (
    detail?.status ||
    item?.badgeLabel ||
    'pending'
  ).toLowerCase();
  const isPending = requestStatus === 'pending';

  const handleBack = () => {
    navigation.goBack();
  };

  const handleViewDoc = (docName: string, docUrl?: string) => {
    Alert.alert(
      'Document Preview',
      docUrl ? `Opening ${docName}\n${docUrl}` : `Opening ${docName} securely...`,
    );
  };

  const handleEditTowers = () => {
    Alert.alert('Towers Requested', 'Select towers permitted for this vendor.');
  };

  const handleApprove = () => {
    setIsApproveModalVisible(true);
  };

  const handleConfirmApproval = async () => {
    if (!approvalId || updatingStatus) {
      return;
    }

    try {
      const result = await dispatch(
        updateApprovalStatus({
          id: approvalId,
          status: 'approved',
        }),
      ).unwrap();

      setIsApproveModalVisible(false);
      dispatch(fetchApprovals(undefined));
      showToast({
        type: 'success',
        title: result?.message || `${vendorName} has been approved successfully.`,
      });
      navigation.goBack();
    } catch (err: any) {
      const errorMessage =
        typeof err === 'string'
          ? err
          : 'Failed to approve vendor. Please try again.';
      showToast({
        type: 'error',
        title: errorMessage,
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

  const handleAskDocs = () => {
    navigation.navigate(REQUEST_MORE_INFO_SCREEN, {
      item,
      mode: 'request_info',
      title: 'Request Documents',
      buttonLabel: 'Send',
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
          <RefreshControl refreshing={loading} onRefresh={handleRefresh} />
        }
      >
        {/* Header */}
        <ResidentRequestHeader
          title="Vendor request"
          onBackPress={handleBack}
        />

        {/* Top Summary Card */}
        <ApplicantSummaryCard
          name={vendorName}
          role={categoryName}
          status={vendorType}
          containerStyle={styles.topCard}
        />

        {/* Section 1: Business Details */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Business Details</Text>
          <View style={styles.sectionBody}>
            <DetailKeyValueRow label="Business name" value={businessName} />
            <DetailKeyValueRow label="Owner" value={ownerName} />
            <DetailKeyValueRow label="Categories" value={categoriesText} />
            <DetailKeyValueRow
              label="Years in business"
              value={yearsInBusiness}
            />
          </View>
        </View>

        {/* Section 2: Verification Documents */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Verification Documents</Text>
          <View style={styles.sectionBody}>
            {verificationDocuments.length > 0 ? (
              verificationDocuments.map((doc, index) => {
                const isMissing = doc.status?.toLowerCase() === 'missing';
                if (isMissing) {
                  return (
                    <View
                      key={`${doc.documentType}-${index}`}
                      style={styles.missingDocRow}
                    >
                      <View style={styles.circlePlaceholder} />
                      <View style={styles.docInfo}>
                        <Text style={styles.docTitle}>{doc.documentName}</Text>
                        <Text style={styles.docSubtitle}>
                          Tap to view securely
                        </Text>
                      </View>
                      <View style={styles.missingBadge}>
                        <Text style={styles.missingBadgeText}>
                          {doc.statusLabel || 'Missing'}
                        </Text>
                      </View>
                    </View>
                  );
                }
                return (
                  <SubmittedDocumentCard
                    key={`${doc.documentType}-${index}`}
                    title={doc.documentName}
                    subtitle="Tap to view securely"
                    onViewPress={() =>
                      handleViewDoc(doc.documentName, doc.documentImage)
                    }
                  />
                );
              })
            ) : (
              <>
                <SubmittedDocumentCard
                  title="ID Proof"
                  subtitle="Tap to view securely"
                  onViewPress={() => handleViewDoc('ID Proof')}
                />
                {/* Missing FSSAI licence row with peach badge */}
                <View style={styles.missingDocRow}>
                  <View style={styles.circlePlaceholder} />
                  <View style={styles.docInfo}>
                    <Text style={styles.docTitle}>FSSAI licence</Text>
                    <Text style={styles.docSubtitle}>Tap to view securely</Text>
                  </View>
                  <View style={styles.missingBadge}>
                    <Text style={styles.missingBadgeText}>Missing</Text>
                  </View>
                </View>
                <SubmittedDocumentCard
                  title="Police verification"
                  subtitle="Tap to view securely"
                  onViewPress={() => handleViewDoc('Police verification')}
                />
                <SubmittedDocumentCard
                  title="Shop licence"
                  subtitle="Tap to view securely"
                  onViewPress={() => handleViewDoc('Shop licence')}
                />
              </>
            )}
          </View>
        </View>

        {/* Section 3: Towers Requested */}
        <View style={styles.section}>
          <View style={styles.rowBetween}>
            <Text style={styles.sectionTitle}>Towers Requested</Text>
            <TouchableOpacity
              onPress={handleEditTowers}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <VectorIcon
                type="Feather"
                name="edit-2"
                size={wp(4.2)}
                color={COLORS.darkText}
              />
            </TouchableOpacity>
          </View>
          {requestedTowers.length > 0 && (
            <View style={styles.towersRow}>
              {requestedTowers.map(tower => (
                <View
                  key={tower.towerId}
                  style={[
                    styles.towerChip,
                    tower.isSelected && styles.towerChipSelected,
                  ]}
                >
                  <Text
                    style={[
                      styles.towerChipText,
                      tower.isSelected && styles.towerChipTextSelected,
                    ]}
                  >
                    {tower.towerName}
                  </Text>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Section 4: Vendor Ratings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Vendor Ratings</Text>
          <View style={styles.ratingRow}>
            <VectorIcon
              type="FontAwesome"
              name="star-o"
              size={wp(5.2)}
              color="#F59E0B"
              style={styles.starIcon}
            />
            <Text style={styles.ratingValueText}>
              {ratingValue}{' '}
              <Text style={styles.ratingOutOfText}>/ {ratingTotal}</Text>
            </Text>
          </View>
          <Text style={styles.ratingSubtitleText}>{ratingDescription}</Text>
        </View>

        {/* Action Buttons */}
        {isPending && (
          <ApprovalDetailActionButtons
            approveLabel="Approve"
            rejectLabel="Reject"
            askMoreInfoLabel="Ask for documents"
            onApprove={handleApprove}
            onReject={handleReject}
            onAskMoreInfo={handleAskDocs}
          />
        )}
      </ScrollView>

      {/* Confirmation Modal for Approve Request */}
      <ApproveRequestModal
        visible={isApproveModalVisible}
        title="Approve vendor request?"
        description={`You are approving ${vendorName} for ${categoryName}.`}
        subNote="The vendor will receive access and a notification."
        onConfirm={handleConfirmApproval}
        onCancel={() => setIsApproveModalVisible(false)}
      />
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
    paddingTop: hp(1),
    paddingBottom: hp(4),
  },
  topCard: {
    marginTop: hp(1.5),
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
  towersRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: wp(2),
    marginTop: hp(0.6),
  },
  towerChip: {
    paddingHorizontal: wp(3.5),
    paddingVertical: hp(0.6),
    borderRadius: wp(4),
    borderWidth: 1,
    borderColor: COLORS.inputBorder,
    backgroundColor: COLORS.lightGrey,
  },
  towerChipSelected: {
    backgroundColor: COLORS.badgeGreenBg,
    borderColor: COLORS.badgeGreenText,
  },
  towerChipText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
  },
  towerChipTextSelected: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    color: COLORS.badgeGreenText,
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
});
