import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import moment from 'moment';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import SubmitButton from '../../components/elements/SubmitButton';
import VectorIcon from '../../components/elements/VectorIcon';
import { HelperApplicationData } from '../../components/blocklist';
import {
  HELPER_ACCESS_PASS_SCREEN,
  HELPER_APPLICATION_SCREEN,
} from '../../navigations/url';
import { SCREENPARAMS } from '../../navigations/types';
import { useAppDispatch, useAppSelector } from '../../stores/hooks';
import { showToast } from '../../services/helper';
import {
  clearDailyHelperDetail,
  fetchDailyHelperDetail,
  updateDailyHelperStatus,
} from '../DailyHelp/Services/DailyHelpSlices';
import {
  selectDailyHelperDetail,
  selectDailyHelperDetailLoading,
  selectUpdatingDailyHelperStatus,
} from '../DailyHelp/Services/DailyHelpSelectors';
import { DailyHelpStatusAction } from '../DailyHelp/Services/DailyHelpTypes';

const formatWorkType = (workType?: string | null): string => {
  if (!workType) return 'Helper';
  return workType.charAt(0).toUpperCase() + workType.slice(1);
};

const formatWorkingDays = (days?: string[]): string => {
  if (!days || days.length === 0) return '-';
  return days.join(', ');
};

const HelperApplicationScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<SCREENPARAMS>>();
  const route =
    useRoute<RouteProp<SCREENPARAMS, typeof HELPER_APPLICATION_SCREEN>>();
  const dispatch = useAppDispatch();

  const paramApp = route.params?.application;
  const targetAssignmentId =
    route.params?.assignmentId ?? paramApp?.assignmentId ?? paramApp?.id;

  const helperDetail = useAppSelector(selectDailyHelperDetail);
  const detailLoading = useAppSelector(selectDailyHelperDetailLoading);
  const updatingStatus = useAppSelector(selectUpdatingDailyHelperStatus);
  const [previewVisible, setPreviewVisible] = useState(false);

  useEffect(() => {
    if (targetAssignmentId) {
      dispatch(fetchDailyHelperDetail(targetAssignmentId));
    }
    return () => {
      dispatch(clearDailyHelperDetail());
    };
  }, [dispatch, targetAssignmentId]);

  const application: HelperApplicationData | null = useMemo(() => {
    if (helperDetail) {
      const flatsList =
        Array.isArray(helperDetail.flats) && helperDetail.flats.length > 0
          ? helperDetail.flats.map(f => `Flat ${f.flatId}`).join(', ')
          : helperDetail.flatId
          ? `Flat ${helperDetail.flatId}`
          : '-';

      return {
        id: String(helperDetail.assignmentId),
        assignmentId: helperDetail.assignmentId,
        applicationCode: `DH-${helperDetail.assignmentId}`,
        name: helperDetail.helperName,
        submittedBy: helperDetail.flatId
          ? `Flat ${helperDetail.flatId}`
          : helperDetail.societyName || 'RWA',
        mobile: helperDetail.mobile ? `+91 ${helperDetail.mobile}` : '-',
        role: formatWorkType(helperDetail.workType),
        flatsServed: flatsList,
        submittedDate: helperDetail.createdAt
          ? moment(helperDetail.createdAt).format('DD MMM YYYY')
          : '-',
        status: helperDetail.assignmentStatus,
        documentName: helperDetail.identityProof || 'Identity document',
        documentType: helperDetail.identityProofType
          ? formatWorkType(helperDetail.identityProofType)
          : 'Aadhaar',
        profileImage: helperDetail.profileImage || undefined,
        societyName: helperDetail.societyName,
        workingDays: helperDetail.workingDays,
      };
    }
    return paramApp ?? null;
  }, [helperDetail, paramApp]);

  const status = application?.status ?? 'pending';
  const identityProofUri =
    helperDetail?.identityProof ||
    (/^https?:\/\//i.test(application?.documentName ?? '')
      ? application?.documentName
      : undefined);

  const performStatusAction = async (
    action: DailyHelpStatusAction,
    remarks: string,
    successTitle: string,
    successMessage: string,
    navigateBackOnSuccess = true,
  ) => {
    const id = application?.assignmentId ?? targetAssignmentId;
    if (!id) return;

    const result = await dispatch(
      updateDailyHelperStatus({
        assignmentId: id,
        action,
        remarks,
      }),
    );

    if (updateDailyHelperStatus.fulfilled.match(result)) {
      showToast({
        type: 'success',
        title: successTitle,
        message: successMessage,
      });
      if (navigateBackOnSuccess) {
        navigation.goBack();
      }
    } else {
      Alert.alert(
        'Action Failed',
        (result.payload as string) || 'Unable to update helper status.',
      );
    }
  };

  const handleApprove = () => {
    if (!application) return;
    performStatusAction(
      'approve',
      'Documents verified successfully',
      'Helper approved',
      `${application.name} has been approved.`,
    );
  };

  const handleReject = () => {
    if (!application) return;
    Alert.alert(
      'Reject Application',
      `Are you sure you want to reject ${application.name}'s application?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reject',
          style: 'destructive',
          onPress: () =>
            performStatusAction(
              'reject',
              'Rejected by RWA',
              'Application rejected',
              `${application.name}'s application has been rejected.`,
            ),
        },
      ],
    );
  };

  const handleRestrictEntry = () => {
    if (!application) return;
    Alert.alert(
      'Restrict Entry',
      `Are you sure you want to restrict entry for ${application.name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Restrict',
          style: 'destructive',
          onPress: () =>
            performStatusAction(
              'restrict',
              'Temporary entry restriction',
              'Entry restricted',
              `${application.name} has been restricted from society entry.`,
              false,
            ),
        },
      ],
    );
  };

  const handleResumeEntry = () => {
    if (!application) return;
    performStatusAction(
      'resume',
      'Restriction removed',
      'Helper resumed',
      `${application.name}'s access has been resumed.`,
      false,
    );
  };

  const handleShowQR = () => {
    if (!application) return;
    navigation.navigate(HELPER_ACCESS_PASS_SCREEN, {
      assignmentId: application.assignmentId ?? targetAssignmentId,
      passData: {
        name: application.name,
        role: application.role,
        helperId: application.applicationCode,
        societyName: application.societyName || '-',
        workingDays: formatWorkingDays(application.workingDays),
        statusText:
          status === 'rejected' || status === 'paused' || status === 'removed'
            ? 'Pass Inactive'
            : 'Pass Active',
        profileImage: application.profileImage,
        application,
      },
    });
  };

  const statusLabel =
    status === 'approved'
      ? 'Approved'
      : status === 'rejected'
      ? 'Rejected'
      : status === 'paused'
      ? 'Paused'
      : status === 'removed'
      ? 'Removed'
      : 'Pending review';

  if (detailLoading && !application) {
    return (
      <View style={styles.screen}>
        <View style={styles.headerRow}>
          <View style={styles.headerLeft}>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Go back"
              activeOpacity={0.7}
              onPress={() => navigation.goBack()}
              style={styles.backBtn}
            >
              <VectorIcon
                type="Feather"
                name="chevron-left"
                size={wp(5.8)}
                color={COLORS.darkText}
              />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Helper application</Text>
          </View>
        </View>
        <View style={styles.loaderCenter}>
          <ActivityIndicator size="large" color={COLORS.darkBtn} />
        </View>
      </View>
    );
  }

  if (!application) {
    return (
      <View style={styles.screen}>
        <View style={styles.headerRow}>
          <View style={styles.headerLeft}>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Go back"
              activeOpacity={0.7}
              onPress={() => navigation.goBack()}
              style={styles.backBtn}
            >
              <VectorIcon
                type="Feather"
                name="chevron-left"
                size={wp(5.8)}
                color={COLORS.darkText}
              />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Helper application</Text>
          </View>
        </View>
        <View style={styles.loaderCenter}>
          <Text style={styles.metaSubText}>Helper details not found.</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <View style={styles.headerRow}>
        <View style={styles.headerLeft}>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Go back"
            activeOpacity={0.7}
            onPress={() => navigation.goBack()}
            style={styles.backBtn}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <VectorIcon
              type="Feather"
              name="chevron-left"
              size={wp(5.8)}
              color={COLORS.darkText}
            />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Helper application</Text>
        </View>

        <View
          style={[
            styles.statusBadge,
            status === 'approved'
              ? styles.approvedBadge
              : status === 'rejected' ||
                status === 'paused' ||
                status === 'removed'
              ? styles.rejectedBadge
              : styles.pendingBadge,
          ]}
        >
          <Text
            style={[
              styles.statusBadgeText,
              status === 'approved'
                ? styles.approvedText
                : status === 'rejected' ||
                  status === 'paused' ||
                  status === 'removed'
                ? styles.rejectedText
                : styles.pendingText,
            ]}
          >
            {statusLabel}
          </Text>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.profileRow}>
          {application.profileImage ? (
            <Image
              source={{ uri: application.profileImage }}
              style={styles.avatarBox}
            />
          ) : (
            <View style={styles.avatarBox} />
          )}
          <View style={styles.profileInfo}>
            <Text style={styles.nameText}>{application.name}</Text>
            <Text style={styles.metaSubText}>
              Application ID: {application.applicationCode}
            </Text>
            <Text style={styles.metaSubText}>
              Submitted by: {application.submittedBy}
            </Text>
          </View>
          <TouchableOpacity
            activeOpacity={0.75}
            onPress={handleShowQR}
            style={styles.showQrButton}
            accessibilityRole="button"
            accessibilityLabel="Show QR"
          >
            <VectorIcon
              type="MaterialCommunityIcons"
              name="qrcode"
              size={wp(3.8)}
              color={COLORS.darkText}
            />
            <Text style={styles.showQrText}>Show QR</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>PERSONAL DETAILS</Text>
        <View style={styles.detailsBlock}>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Mobile</Text>
            <Text style={styles.detailValue}>{application.mobile}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Role</Text>
            <Text style={styles.detailValue}>{application.role}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Flats served</Text>
            <Text style={styles.detailValue}>{application.flatsServed}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Submitted</Text>
            <Text style={styles.detailValue}>{application.submittedDate}</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>IDENTITY DOCUMENT</Text>
        <TouchableOpacity
          activeOpacity={0.75}
          onPress={() => {
            if (identityProofUri) {
              setPreviewVisible(true);
            } else {
              Alert.alert(
                'Identity Proof',
                'No identity document image available.',
              );
            }
          }}
          style={styles.documentRow}
        >
          <View style={styles.docLeft}>
            <View style={styles.docIconCircle}>
              <Image
                source={{ uri: identityProofUri || '' }}
                style={styles.avatarBox}
              />
            </View>
            <View style={styles.docTextWrap}>
              <Text style={styles.docTitle} numberOfLines={3}>
                {/* {application.documentName} */}
                Identity Proof
              </Text>
              {/* <Text style={styles.docSubtitle} numberOfLines={1}>
                {application.documentType}
              </Text> */}
            </View>
          </View>
          <VectorIcon
            type="Feather"
            name="eye"
            size={wp(5)}
            color={COLORS.darkText}
          />
        </TouchableOpacity>
      </ScrollView>

      {status === 'pending' || status === 'approved' || status === 'paused' ? (
        <View style={styles.bottomFooter}>
          {status === 'pending' ? (
            <>
              <SubmitButton
                title="Approve helper"
                onPress={handleApprove}
                disabled={updatingStatus}
                loading={updatingStatus}
                containerStyle={styles.noTopPadding}
              />
              <SubmitButton
                title="Rejected application"
                variant="outline"
                onPress={handleReject}
                disabled={updatingStatus}
                containerStyle={styles.secondaryBtnContainer}
              />
            </>
          ) : null}

          {status === 'approved' ? (
            <SubmitButton
              title="Restrict Entry"
              onPress={handleRestrictEntry}
              disabled={updatingStatus}
              loading={updatingStatus}
              containerStyle={styles.noTopPadding}
            />
          ) : null}

          {status === 'paused' ? (
            <SubmitButton
              title="Resume helper"
              onPress={handleResumeEntry}
              disabled={updatingStatus}
              loading={updatingStatus}
              containerStyle={styles.noTopPadding}
            />
          ) : null}
        </View>
      ) : null}

      <Modal
        visible={previewVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setPreviewVisible(false)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setPreviewVisible(false)}
        >
          <Pressable style={styles.modalCard} onPress={() => {}}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Identity Proof</Text>
              <TouchableOpacity
                onPress={() => setPreviewVisible(false)}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <VectorIcon
                  type="Feather"
                  name="x"
                  size={wp(5.5)}
                  color={COLORS.darkText}
                />
              </TouchableOpacity>
            </View>
            {identityProofUri ? (
              <Image
                source={{ uri: identityProofUri }}
                style={styles.modalImage}
                resizeMode="contain"
              />
            ) : null}
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
};

export default HelperApplicationScreen;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: wp(5),
    paddingTop: Platform.OS === 'ios' ? hp(2) : 0,
    paddingBottom: hp(1.2),
    backgroundColor: COLORS.white,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  backBtn: {
    marginRight: wp(2.5),
  },
  headerTitle: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.l2,
    color: COLORS.darkText,
  },
  statusBadge: {
    paddingHorizontal: wp(3),
    paddingVertical: hp(0.45),
    borderRadius: wp(4),
  },
  pendingBadge: {
    backgroundColor: COLORS.ownerWaitingBg,
  },
  approvedBadge: {
    backgroundColor: COLORS.approvalChipActiveBg,
  },
  rejectedBadge: {
    backgroundColor: COLORS.badgeUrgentBg,
  },
  statusBadgeText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
  },
  pendingText: {
    color: COLORS.ownerWaitingText,
  },
  approvedText: {
    color: COLORS.approvalChipActiveText,
  },
  rejectedText: {
    color: COLORS.badgeUrgentText,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: wp(5),
    paddingTop: hp(1.5),
    paddingBottom: hp(3),
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: hp(3.2),
  },
  avatarBox: {
    width: wp(15),
    height: wp(15),
    borderRadius: wp(3.5),
    backgroundColor: COLORS.lightGrey,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    marginRight: wp(3.8),
  },
  profileInfo: {
    flex: 1,
    paddingRight: wp(2),
  },
  showQrButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(1.4),
    paddingHorizontal: wp(3),
    paddingVertical: hp(0.8),
    borderRadius: wp(2.5),
    backgroundColor: COLORS.lightGrey,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  showQrText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.darkText,
  },
  nameText: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
  },
  metaSubText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.textSecondary,
    marginTop: hp(0.35),
  },
  sectionTitle: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.minTiny,
    color: COLORS.darkText,
    letterSpacing: 0.6,
    marginBottom: hp(1.6),
  },
  detailsBlock: {
    gap: hp(2),
    marginBottom: hp(3.2),
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  detailLabel: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
  },
  detailValue: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.darkText,
  },
  documentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: wp(3),
    paddingVertical: hp(0.6),
    marginBottom: hp(3.5),
  },
  docLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    minWidth: 0,
  },
  docTextWrap: {
    flex: 1,
    minWidth: 0,
    marginLeft: wp(10),
  },
  docIconCircle: {
    width: wp(9.5),
    height: wp(9.5),
    borderRadius: wp(4.75),
    backgroundColor: COLORS.avatarBg,
  },
  docTitle: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
  },
  docSubtitle: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.textSecondary,
    marginTop: hp(0.25),
  },
  bottomFooter: {
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.cardBorder,
    paddingHorizontal: wp(5),
    paddingTop: hp(1.4),
    paddingBottom: Platform.OS === 'ios' ? hp(3) : hp(2),
  },
  noTopPadding: {
    paddingTop: 0,
  },
  secondaryBtnContainer: {
    paddingTop: hp(1.4),
  },
  loaderCenter: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: wp(5),
  },
  modalCard: {
    width: '100%',
    backgroundColor: COLORS.white,
    borderRadius: wp(3.5),
    padding: wp(4),
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: hp(1.5),
  },
  modalTitle: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
  },
  modalImage: {
    width: '100%',
    height: hp(45),
    borderRadius: wp(2),
    backgroundColor: COLORS.lightGrey,
  },
});
