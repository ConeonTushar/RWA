import React, { useCallback, useEffect, useState } from 'react';
import {
  StyleSheet,
  View,
  ScrollView,
  StatusBar,
  Platform,
  Alert,
  Text,
  RefreshControl,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import {
  ResidentRequestHeader,
  ApplicantSummaryCard,
  DetailKeyValueRow,
  OwnerApprovalStatusCard,
  SubmittedDocumentCard,
  ApprovalDetailActionButtons,
  ApproveRequestModal,
} from '../../components/approvals';
import { SCREENPARAMS } from '../../navigations/types';
import {
  RESIDENT_REQUEST_DETAIL_SCREEN,
  REQUEST_MORE_INFO_SCREEN,
} from '../../navigations/url';
import { useAppDispatch, useAppSelector } from '../../stores/hooks';
import {
  clearSelectedApprovalDetail,
  fetchApprovalDetail,
  fetchApprovals,
  updateApprovalStatus,
} from './Services/Approvals.slices';
import {
  selectApprovalDetailLoading,
  selectApprovalUpdatingStatus,
  selectSelectedApprovalDetail,
} from './Services/Approvals.selectors';
import { showToast } from '../../services/helper';

type RouteProps = RouteProp<
  SCREENPARAMS,
  typeof RESIDENT_REQUEST_DETAIL_SCREEN
>;

const ResidentRequestDetailScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<RouteProps>();
  const dispatch = useAppDispatch();

  const item = route.params?.item;
  const approvalId = item?.id;

  const loading = useAppSelector(selectApprovalDetailLoading);
  const updatingStatus = useAppSelector(selectApprovalUpdatingStatus);
  const detail = useAppSelector(selectSelectedApprovalDetail);

  const [isApproveModalVisible, setIsApproveModalVisible] = useState(false);

  useEffect(() => {
    if (approvalId) {
      dispatch(fetchApprovalDetail(approvalId));
    }
    return () => {
      dispatch(clearSelectedApprovalDetail());
    };
  }, [approvalId, dispatch]);

  const handleRefresh = useCallback(() => {
    if (approvalId) {
      dispatch(fetchApprovalDetail(approvalId));
    }
  }, [approvalId, dispatch]);

  // Resolve fields from API detail response with fallbacks to route params/defaults
  const applicantName =
    detail?.applicantInformation?.fullName ||
    detail?.title ||
    item?.title ||
    'Rahul Sharma';
  const phoneNumber =
    detail?.applicantInformation?.phoneNumber || '+91 98765 43210';
  const roleName =
    detail?.applicantInformation?.requestedRole ||
    item?.detailText?.replace('Requested role: ', '') ||
    'Family member';
  const flatNumber =
    detail?.applicantInformation?.flatNumber ||
    detail?.flatInformation?.flatNumber ||
    (item?.subtitle ? item.subtitle.split('·')[0].trim() : 'B-204');
  const flatStatus = detail?.flatInformation?.flatStatus || 'Register';
  const currentOwner = detail?.flatInformation?.currentOwner || 'Amit Sharma';
  const currentTenants =
    detail?.flatInformation?.currentTenants !== undefined &&
    detail?.flatInformation?.currentTenants !== null
      ? String(detail.flatInformation.currentTenants)
      : '1';
  const ownerBadgeLabel =
    detail?.ownerApproval?.statusLabel || 'Waiting for owner';
  const ownerDescription =
    detail?.ownerApproval?.message ||
    'Owner approval is required for tenant and family-member requests.';
  const submittedDocuments = detail?.submittedDocuments ?? [];
  const requestStatus = (
    detail?.status ||
    item?.badgeLabel ||
    'pending'
  ).toLowerCase();
  const isPending = requestStatus === 'pending';

  const handleBackPress = () => {
    navigation.goBack();
  };

  const handleRegisterPress = () => {
    Alert.alert(
      'Flat Registration',
      `View registry details for Flat ${flatNumber}`,
    );
  };

  const handleViewDocument = (documentTitle: string, documentUrl?: string) => {
    Alert.alert(
      'View Document',
      documentUrl
        ? `Opening ${documentTitle}\n${documentUrl}`
        : `Opening ${documentTitle} securely...`,
    );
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
        title:
          result?.message || `${applicantName} has been approved successfully.`,
      });
      navigation.goBack();
    } catch (err: any) {
      const errorMessage =
        typeof err === 'string'
          ? err
          : 'Failed to approve request. Please try again.';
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
      title: 'Request More Information',
      buttonLabel: 'Reject',
    });
  };

  const handleAskMoreInfo = () => {
    navigation.navigate(REQUEST_MORE_INFO_SCREEN, {
      item,
      mode: 'request_info',
      title: 'Request More Information',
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
        {/* Back navigation header */}
        <ResidentRequestHeader
          title="Resident Request"
          onBackPress={handleBackPress}
        />

        {/* Top summary card with soft mint gradient */}
        <ApplicantSummaryCard
          name={applicantName}
          role={roleName}
          status="Applicant"
          containerStyle={styles.topCard}
        />

        {/* Section 1: Applicant Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Applicant Information</Text>
          <View style={styles.sectionBody}>
            <DetailKeyValueRow label="Full name" value={applicantName} />
            <DetailKeyValueRow label="Phone number" value={phoneNumber} />
            <DetailKeyValueRow label="Requested role" value={roleName} />
            <DetailKeyValueRow label="Flat number" value={flatNumber} />
          </View>
        </View>

        {/* Section 2: Flat Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Flat Information</Text>
          <View style={styles.sectionBody}>
            <DetailKeyValueRow
              label={`Flat ${flatNumber}`}
              value={flatStatus}
              valueColor={COLORS.registerGreen}
              isLink={true}
              onLinkPress={handleRegisterPress}
            />
            <DetailKeyValueRow label="Current owner" value={currentOwner} />
            <DetailKeyValueRow label="Current tenants" value={currentTenants} />
          </View>
        </View>

        {/* Section 3: Owner Approval */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Owner Approval</Text>
          <OwnerApprovalStatusCard
            statusText="Owner approval status"
            badgeLabel={ownerBadgeLabel}
            description={ownerDescription}
            containerStyle={styles.ownerCard}
          />
        </View>

        {/* Section 4: Submitted Documents */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Submitted Documents</Text>
          <View style={styles.sectionBody}>
            {submittedDocuments.length > 0 ? (
              submittedDocuments.map((doc, index) => (
                <SubmittedDocumentCard
                  key={`${doc.documentType}-${index}`}
                  title={doc.documentName}
                  subtitle="Tap to view securely"
                  onViewPress={() =>
                    handleViewDocument(doc.documentName, doc.documentImage)
                  }
                />
              ))
            ) : (
              <>
                <SubmittedDocumentCard
                  title="ID Proof"
                  subtitle="Tap to view securely"
                  onViewPress={() => handleViewDocument('ID Proof')}
                />
                <SubmittedDocumentCard
                  title="Rent agreement"
                  subtitle="Tap to view securely"
                  onViewPress={() => handleViewDocument('Rent agreement')}
                />
                <SubmittedDocumentCard
                  title="Ownership proof"
                  subtitle="Document availability depends on the requested resident role."
                  isApplicable={false}
                  notApplicableLabel="Not applicable"
                />
              </>
            )}
          </View>
        </View>

        {/* Action Buttons: Approve, Reject, Ask for more information */}
        {isPending && (
          <ApprovalDetailActionButtons
            onApprove={handleApprove}
            onReject={handleReject}
            onAskMoreInfo={handleAskMoreInfo}
          />
        )}
      </ScrollView>

      {/* Confirmation Modal for Approve Request */}
      <ApproveRequestModal
        visible={isApproveModalVisible}
        applicantName={applicantName}
        roleName={`a ${roleName}`}
        flatNumber={`Flat ${flatNumber}`}
        onConfirm={handleConfirmApproval}
        onCancel={() => setIsApproveModalVisible(false)}
      />
    </View>
  );
};

export default ResidentRequestDetailScreen;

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
    marginTop: hp(2.4),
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
  ownerCard: {
    marginTop: hp(0.4),
  },
});
