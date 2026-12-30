import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import {
  ApplicantSummaryCard,
  ApproveRequestModal,
  DetailKeyValueRow,
  ResidentRequestHeader,
} from '../../components/approvals';
import SubmitButton from '../../components/elements/SubmitButton';
import { SCREENPARAMS } from '../../navigations/types';
import { LOCAL_BUSINESS_DETAIL_SCREEN } from '../../navigations/url';
import { useAppDispatch, useAppSelector } from '../../stores/hooks';
import { selectSocietyId } from '../Onboarding/Services/Auth.selector';
import {
  clearSelectedBusinessDetail,
  fetchBusinessById,
  updateBusinessStatus,
} from './Services/ApprovalsSlices';
import {
  selectBusinessActionLoading,
  selectBusinessDetailLoading,
  selectSelectedBusiness,
} from './Services/ApprovalsSelectors';
import { LocalBusinessItem } from './Services/ApprovalsTypes';
import { showToast } from '../../services/helper';

type RouteProps = RouteProp<SCREENPARAMS, typeof LOCAL_BUSINESS_DETAIL_SCREEN>;

const formatStatusLabel = (status?: string | null): string => {
  if (!status) return 'Pending';
  return status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();
};

const formatDateLabel = (isoDate?: string | null): string => {
  if (!isoDate) return '-';
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

const LocalBusinessDetailScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<RouteProps>();
  const dispatch = useAppDispatch();

  const societyId = useAppSelector(selectSocietyId);
  const businessFromParams = route.params?.business as
    | LocalBusinessItem
    | undefined;
  const businessId = route.params?.businessId ?? businessFromParams?.id;

  const detail = useAppSelector(selectSelectedBusiness);
  const detailLoading = useAppSelector(selectBusinessDetailLoading);
  const actionLoading = useAppSelector(selectBusinessActionLoading);

  const [isApproveModalVisible, setIsApproveModalVisible] = useState(false);

  useEffect(() => {
    if (businessId) {
      dispatch(fetchBusinessById({ id: businessId, societyId }));
    }
    return () => {
      dispatch(clearSelectedBusinessDetail());
    };
  }, [dispatch, businessId, societyId]);

  const business = detail || businessFromParams;
  const businessName = business?.businessName || 'Local Business';
  const categoryLabel =
    [business?.category, business?.subcategory].filter(Boolean).join(' · ') ||
    'Business';
  const statusLabel = formatStatusLabel(business?.status);
  const normalizedStatus = (business?.status || 'pending').toLowerCase();
  const isPending = normalizedStatus === 'pending';
  const statusVariant =
    normalizedStatus === 'approved'
      ? 'success'
      : normalizedStatus === 'rejected'
        ? 'urgent'
        : 'warning';

  const handleConfirmApproval = async () => {
    if (!businessId) {
      setIsApproveModalVisible(false);
      return;
    }
    try {
      const res = await dispatch(
        updateBusinessStatus({
          id: businessId,
          status: 'approved',
          isVerified: true,
          societyId,
        }),
      ).unwrap();
      setIsApproveModalVisible(false);
      showToast({
        type: 'success',
        title: res.message || `${businessName} approved successfully.`,
      });
      navigation.goBack();
    } catch (err: any) {
      setIsApproveModalVisible(false);
      showToast({
        type: 'error',
        title: typeof err === 'string' ? err : 'Failed to approve business',
      });
    }
  };

  const handleReject = async () => {
    if (!businessId) return;
    try {
      const res = await dispatch(
        updateBusinessStatus({
          id: businessId,
          status: 'rejected',
          isVerified: false,
          societyId,
        }),
      ).unwrap();
      showToast({
        type: 'success',
        title: res.message || `${businessName} rejected.`,
      });
      navigation.goBack();
    } catch (err: any) {
      showToast({
        type: 'error',
        title: typeof err === 'string' ? err : 'Failed to reject business',
      });
    }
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
        <ResidentRequestHeader
          title="Business Request"
          onBackPress={() => navigation.goBack()}
        />

        {detailLoading && !business ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={COLORS.greenPrimary} />
          </View>
        ) : (
          <>
            <ApplicantSummaryCard
              name={businessName}
              role={categoryLabel}
              status={statusLabel}
              statusVariant={statusVariant}
              imageUrl={business?.logoUrl}
              containerStyle={styles.topCard}
            />

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Business Information</Text>
              <View style={styles.sectionBody}>
                <DetailKeyValueRow label="Business name" value={businessName} />
                <DetailKeyValueRow
                  label="Category"
                  value={business?.category || '-'}
                />
                <DetailKeyValueRow
                  label="Subcategory"
                  value={business?.subcategory || '-'}
                />
                <DetailKeyValueRow
                  label="Business type"
                  value={business?.businessType || '-'}
                />
                <DetailKeyValueRow
                  label="Verified"
                  value={business?.isVerified ? 'Yes' : 'No'}
                />
                <DetailKeyValueRow
                  label="Description"
                  value={business?.description || '-'}
                />
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Owner & Contact Details</Text>
              <View style={styles.sectionBody}>
                <DetailKeyValueRow
                  label="Owner name"
                  value={business?.ownerName || '-'}
                />
                <DetailKeyValueRow
                  label="Mobile number"
                  value={business?.mobileNumber || '-'}
                />
                <DetailKeyValueRow
                  label="WhatsApp"
                  value={business?.whatsappNumber || '-'}
                />
                <DetailKeyValueRow
                  label="Tower / Flat"
                  value={business?.towerFlat || '-'}
                />
                <DetailKeyValueRow
                  label="Submitted on"
                  value={formatDateLabel(business?.createdAt)}
                />
              </View>
            </View>
          </>
        )}
      </ScrollView>

      {!(detailLoading && !business) && isPending && (
        <View style={styles.actionsContainer}>
          <SubmitButton
            title="Approve & Verify"
            onPress={() => setIsApproveModalVisible(true)}
            loading={actionLoading}
            disabled={actionLoading}
            containerStyle={styles.submitBtnContainer}
            buttonStyle={styles.approveButton}
          />

          <SubmitButton
            title="Reject Business"
            variant="outline"
            onPress={handleReject}
            loading={actionLoading}
            disabled={actionLoading}
            containerStyle={styles.submitBtnContainer}
            buttonStyle={styles.rejectButton}
            textStyle={styles.rejectButtonText}
          />
        </View>
      )}

      <ApproveRequestModal
        visible={isApproveModalVisible}
        title="Approve local business?"
        applicantName={businessName}
        description={`Are you sure you want to approve and verify ${businessName}?`}
        subNote="The business will be marked as approved and verified for residents."
        confirmButtonLabel={actionLoading ? 'Approving...' : 'Approve & Verify'}
        onCancel={() => setIsApproveModalVisible(false)}
        onConfirm={handleConfirmApproval}
      />
    </View>
  );
};

export default LocalBusinessDetailScreen;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  scrollContent: {
    paddingHorizontal: wp(5),
    paddingTop: Platform.OS === 'ios' ? hp(1) : 0,
    paddingBottom: hp(6),
  },
  loadingContainer: {
    paddingVertical: hp(12),
    alignItems: 'center',
    justifyContent: 'center',
  },
  topCard: {
    marginTop: hp(1),
  },
  section: {
    marginTop: hp(2.6),
  },
  sectionTitle: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
    marginBottom: hp(1),
  },
  sectionBody: {
    backgroundColor: COLORS.lightGrey,
    borderRadius: wp(3.5),
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    paddingHorizontal: wp(4),
    paddingVertical: hp(1),
  },
  actionsContainer: {
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.cardBorder,
    paddingHorizontal: wp(5),
    paddingTop: hp(1.5),
    paddingBottom: Platform.OS === 'ios' ? hp(3) : hp(2),
    gap: hp(1.2),
  },
  submitBtnContainer: {
    paddingTop: 0,
  },
  approveButton: {
    backgroundColor: COLORS.black,
  },
  rejectButton: {
    borderColor: COLORS.black,
  },
  rejectButtonText: {
    color: COLORS.black,
  },
});
