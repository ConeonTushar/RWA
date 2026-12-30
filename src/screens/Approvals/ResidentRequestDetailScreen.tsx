import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  View,
  ScrollView,
  StatusBar,
  Platform,
  Alert,
  Text,
  ActivityIndicator,
  Linking,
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
  fetchResidentRequestDetail,
  performResidentApprovalAction,
} from './Services/ApprovalsSlices';
import {
  selectApprovalActionLoading,
  selectResidentRequestDetail,
  selectResidentRequestDetailLoading,
} from './Services/ApprovalsSelectors';
import { showToast } from '../../services/helper';

type RouteProps = RouteProp<
  SCREENPARAMS,
  typeof RESIDENT_REQUEST_DETAIL_SCREEN
>;

const formatOwnerStatusLabel = (status?: string | null): string => {
  if (!status) return 'Waiting for owner';
  const normalized = status.trim().toLowerCase();
  if (normalized === 'waiting_for_owner') return 'Waiting for owner';
  if (normalized === 'approved') return 'Approved by owner';
  if (normalized === 'rejected') return 'Rejected by owner';
  return status.replace(/_/g, ' ');
};

const ResidentRequestDetailScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<RouteProps>();
  const dispatch = useAppDispatch();

  const item = route.params?.item;
  const requestId = item?.id;

  const detail = useAppSelector(selectResidentRequestDetail);
  const detailLoading = useAppSelector(selectResidentRequestDetailLoading);
  const actionLoading = useAppSelector(selectApprovalActionLoading);

  const [isApproveModalVisible, setIsApproveModalVisible] = useState(false);

  useEffect(() => {
    if (requestId) {
      dispatch(fetchResidentRequestDetail(requestId));
    }
    return () => {
      dispatch(clearSelectedApprovalDetail());
    };
  }, [dispatch, requestId]);

  const applicantName =
    detail?.fullName || detail?.full_name || item?.title || 'Applicant';
  const phoneNumber =
    detail?.phoneNumber ||
    detail?.phone_number ||
    detail?.phone ||
    item?.phoneNumber ||
    '-';
  const roleName =
    detail?.requestedRole ||
    detail?.requested_role ||
    item?.requestedRole ||
    item?.detailText?.replace('Requested role: ', '') ||
    'Resident';
  const flatNumber =
    detail?.flatNumber ||
    detail?.flat_number ||
    item?.flatNumber ||
    (item?.subtitle
      ? item.subtitle
          .split('·')[0]
          .replace(/^Flat\s+/i, '')
          .trim()
      : '-');
  const towerName =
    detail?.towerName || detail?.tower_name || item?.towerName || '-';
  const currentOwnerName =
    detail?.currentOwnerName || detail?.current_owner_name || '-';
  const currentTenantsCount = String(
    detail?.currentTenantsCount ?? detail?.current_tenants_count ?? 0,
  );
  const ownerApprovalBadge =
    detail?.ownerApprovalLabel ||
    formatOwnerStatusLabel(
      detail?.ownerApprovalStatus || detail?.owner_approval_status,
    );
  const ownerApprovalDescription =
    detail?.ownerApprovalDescription ||
    'Owner approval is required for tenant and family-member requests.';

  const idProofUrl = detail?.idProofUrl || detail?.id_proof_url || null;
  const rentAgreementUrl =
    detail?.rentAgreementUrl || detail?.rent_agreement_url || null;
  const ownershipProofUrl =
    detail?.ownershipProofUrl || detail?.ownership_proof_url || null;

  const handleBackPress = () => {
    navigation.goBack();
  };

  const handleRegisterPress = () => {
    Alert.alert(
      'Flat Registration',
      `View registry details for Flat ${flatNumber}`,
    );
  };

  const handleViewDocument = async (
    documentTitle: string,
    url?: string | null,
  ) => {
    if (!url) {
      Alert.alert(documentTitle, 'Document URL is not available.');
      return;
    }
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert(documentTitle, `Unable to open document: ${url}`);
      }
    } catch {
      Alert.alert(documentTitle, 'Failed to open document.');
    }
  };

  const handleApprove = () => {
    setIsApproveModalVisible(true);
  };

  const handleConfirmApproval = async () => {
    if (!requestId) {
      setIsApproveModalVisible(false);
      return;
    }
    try {
      const res = await dispatch(
        performResidentApprovalAction({
          id: requestId,
          action: 'approve',
        }),
      ).unwrap();
      setIsApproveModalVisible(false);
      showToast({
        type: 'success',
        title:
          res.message || `${applicantName} has been approved successfully.`,
      });
      navigation.goBack();
    } catch (err: any) {
      setIsApproveModalVisible(false);
      showToast({
        type: 'error',
        title: typeof err === 'string' ? err : 'Failed to approve request',
      });
    }
  };

  const handleReject = () => {
    navigation.navigate(REQUEST_MORE_INFO_SCREEN, {
      item,
      mode: 'reject',
      title: 'Reject Request',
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
      >
        {/* Back navigation header */}
        <ResidentRequestHeader
          title="Resident Request"
          onBackPress={handleBackPress}
        />

        {detailLoading && !detail ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={COLORS.greenPrimary} />
          </View>
        ) : (
          <>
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
                  label={
                    towerName && towerName !== '-'
                      ? `${towerName} - ${flatNumber}`
                      : `Flat ${flatNumber}`
                  }
                  value="Register"
                  valueColor={COLORS.registerGreen}
                  isLink={true}
                  onLinkPress={handleRegisterPress}
                />
                <DetailKeyValueRow label="Tower" value={towerName} />
                <DetailKeyValueRow
                  label="Current owner"
                  value={currentOwnerName}
                />
                <DetailKeyValueRow
                  label="Current tenants"
                  value={currentTenantsCount}
                />
              </View>
            </View>

            {/* Section 3: Owner Approval */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Owner Approval</Text>
              <OwnerApprovalStatusCard
                statusText="Owner approval status"
                badgeLabel={ownerApprovalBadge}
                description={ownerApprovalDescription}
                containerStyle={styles.ownerCard}
              />
            </View>

            {/* Section 4: Submitted Documents */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Submitted Documents</Text>
              <View style={styles.sectionBody}>
                <SubmittedDocumentCard
                  title="ID Proof"
                  subtitle={
                    idProofUrl
                      ? 'Tap to view securely'
                      : 'Document not uploaded'
                  }
                  isApplicable={Boolean(idProofUrl)}
                  notApplicableLabel="Not uploaded"
                  onViewPress={() => handleViewDocument('ID Proof', idProofUrl)}
                />
                <SubmittedDocumentCard
                  title="Rent agreement"
                  subtitle={
                    rentAgreementUrl
                      ? 'Tap to view securely'
                      : 'Document availability depends on the requested resident role.'
                  }
                  isApplicable={Boolean(rentAgreementUrl)}
                  notApplicableLabel="Not applicable"
                  onViewPress={() =>
                    handleViewDocument('Rent agreement', rentAgreementUrl)
                  }
                />
                <SubmittedDocumentCard
                  title="Ownership proof"
                  subtitle={
                    ownershipProofUrl
                      ? 'Tap to view securely'
                      : 'Document availability depends on the requested resident role.'
                  }
                  isApplicable={Boolean(ownershipProofUrl)}
                  notApplicableLabel="Not applicable"
                  onViewPress={() =>
                    handleViewDocument('Ownership proof', ownershipProofUrl)
                  }
                />
              </View>
            </View>
          </>
        )}
      </ScrollView>

      {/* Fixed Bottom Action Buttons: Approve, Reject, Ask for more information */}
      {!(detailLoading && !detail) ? (
        <View style={styles.footerContainer}>
          <ApprovalDetailActionButtons
            onApprove={handleApprove}
            onReject={handleReject}
            onAskMoreInfo={handleAskMoreInfo}
            containerStyle={styles.footerButtons}
          />
        </View>
      ) : null}

      {/* Confirmation Modal for Approve Request */}
      <ApproveRequestModal
        visible={isApproveModalVisible}
        applicantName={applicantName}
        roleName={`a ${roleName}`}
        flatNumber={`Flat ${flatNumber}`}
        confirmButtonLabel={actionLoading ? 'Approving...' : 'Confirm approval'}
        onConfirm={handleConfirmApproval}
        onCancel={() => {
          if (!actionLoading) setIsApproveModalVisible(false);
        }}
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
    paddingTop: Platform.OS === 'ios' ? hp(1) : 0,
    paddingBottom: hp(3),
  },
  footerContainer: {
    paddingHorizontal: wp(5),
    paddingTop: hp(1.2),
    paddingBottom: hp(1),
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
  loadingContainer: {
    paddingVertical: hp(12),
    alignItems: 'center',
    justifyContent: 'center',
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
