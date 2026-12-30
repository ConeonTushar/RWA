import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import { NoticeHeader } from '../../components/notices';
import SubmitButton from '../../components/elements/SubmitButton';
import VectorIcon from '../../components/elements/VectorIcon';
import { ADD_GUARD_SCREEN, GUARD_DETAIL_SCREEN } from '../../navigations/url';
import { SCREENPARAMS } from '../../navigations/types';
import { useAppDispatch, useAppSelector } from '../../stores/hooks';
import {
  clearGuardDetail,
  fetchGuardDetail,
} from './Services/GuardsSlices';
import {
  selectGuardDetail,
  selectGuardDetailError,
  selectGuardDetailLoading,
} from './Services/GuardsSelectors';

const capitalize = (value?: string | null): string => {
  if (!value) return '-';
  return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
};

const formatWorkingDays = (days?: string[]): string => {
  if (!Array.isArray(days) || days.length === 0) return '-';
  return days.map(day => capitalize(day)).join(', ');
};

const getFileNameFromUrl = (url?: string | null): string => {
  if (!url) return 'Identity proof';
  const lastSegment = url.split('/').pop()?.split('?')[0];
  return lastSegment || 'Identity proof';
};

const GuardDetailScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<SCREENPARAMS>>();
  const route =
    useRoute<RouteProp<SCREENPARAMS, typeof GUARD_DETAIL_SCREEN>>();
  const dispatch = useAppDispatch();

  const guardDetail = useAppSelector(selectGuardDetail);
  const guardDetailLoading = useAppSelector(selectGuardDetailLoading);
  const guardDetailError = useAppSelector(selectGuardDetailError);

  const [previewVisible, setPreviewVisible] = useState(false);

  const routeGuard = route.params?.guard;
  const targetGuardId = route.params?.guardId ?? routeGuard?.id;

  const loadGuardDetail = useCallback(() => {
    if (targetGuardId) {
      dispatch(fetchGuardDetail(targetGuardId));
    }
  }, [dispatch, targetGuardId]);

  useEffect(() => {
    loadGuardDetail();
    return () => {
      dispatch(clearGuardDetail());
    };
  }, [dispatch, loadGuardDetail]);

  const assignment = guardDetail?.assignment;
  const fullName = guardDetail?.fullName ?? routeGuard?.name ?? 'Guard';
  const guardCode = guardDetail?.guardId ?? routeGuard?.guardCode ?? '-';
  const profileImage = guardDetail?.profileImage ?? routeGuard?.profileImage;
  const mobile = guardDetail?.mobile || routeGuard?.mobile || '-';
  const email = guardDetail?.email || '-';
  const role = capitalize(guardDetail?.role ?? assignment?.role ?? 'guard');
  const statusText = capitalize(guardDetail?.status ?? assignment?.status);
  const isActive =
    (guardDetail?.status ?? assignment?.status)?.toLowerCase() === 'active';
  const societyName =
    guardDetail?.societyName ?? assignment?.societyName ?? '-';
  const gateName =
    guardDetail?.gateName ?? assignment?.gateName ?? routeGuard?.gate ?? '-';
  const shift = capitalize(
    guardDetail?.shift ?? assignment?.shift ?? routeGuard?.shift,
  );
  const workingDays = formatWorkingDays(
    guardDetail?.workingDays ??
      assignment?.workingDays ??
      routeGuard?.workingDays,
  );
  const identityProof = guardDetail?.identityProof;

  const handleEditPress = () => {
    if (!guardDetail) return;
    navigation.navigate(ADD_GUARD_SCREEN, { guardDetail });
  };

  return (
    <View style={styles.screen}>
      <View style={styles.headerWrapper}>
        <NoticeHeader
          title="Guard details"
          onBackPress={() => navigation.goBack()}
        />
      </View>

      {guardDetailLoading && !guardDetail ? (
        <View style={styles.centerState}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : guardDetailError && !guardDetail ? (
        <View style={styles.centerState}>
          <Text style={styles.errorText}>{guardDetailError}</Text>
          <TouchableOpacity
            activeOpacity={0.75}
            onPress={loadGuardDetail}
            style={styles.retryButton}
          >
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.profileRow}>
            {profileImage ? (
              <Image source={{ uri: profileImage }} style={styles.avatarBox} />
            ) : (
              <View style={styles.avatarBox} />
            )}
            <View style={styles.profileInfo}>
              <Text style={styles.nameText}>{fullName}</Text>
              <Text style={styles.codeText}>Guard ID: {guardCode}</Text>
            </View>
            {guardDetail?.status ? (
              <View
                style={[
                  styles.statusBadge,
                  isActive ? styles.activeBadge : styles.inactiveBadge,
                ]}
              >
                <Text
                  style={[
                    styles.statusBadgeText,
                    isActive ? styles.activeBadgeText : styles.inactiveBadgeText,
                  ]}
                >
                  {statusText}
                </Text>
              </View>
            ) : null}
          </View>

          <Text style={styles.sectionTitle}>PERSONAL DETAILS</Text>
          <View style={styles.detailsBlock}>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Mobile</Text>
              <Text style={styles.detailValue}>{mobile}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Email</Text>
              <Text style={styles.detailValue}>{email}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Role</Text>
              <Text style={styles.detailValue}>{role}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Status</Text>
              <Text style={styles.detailValue}>{statusText}</Text>
            </View>
          </View>

          <Text style={styles.sectionTitle}>DUTY DETAILS</Text>
          <View style={styles.detailsBlock}>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Society</Text>
              <Text style={styles.detailValue}>{societyName}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Gate</Text>
              <Text style={styles.detailValue}>{gateName}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Shift</Text>
              <Text style={styles.detailValue}>{shift}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Working Days</Text>
              <Text style={styles.detailValue}>{workingDays}</Text>
            </View>
          </View>

          <Text style={styles.sectionTitle}>IDENTITY DOCUMENT</Text>
          {identityProof ? (
            <TouchableOpacity
              activeOpacity={0.75}
              onPress={() => setPreviewVisible(true)}
              style={styles.documentRow}
            >
              <View style={styles.docLeft}>
                <Image
                  source={{ uri: identityProof }}
                  style={styles.docThumbnail}
                />
                <View style={styles.docInfo}>
                  <Text style={styles.docTitle} numberOfLines={1}>
                    {getFileNameFromUrl(identityProof)}
                  </Text>
                  <Text style={styles.docSubtitle}>Identity Proof</Text>
                </View>
              </View>
              <VectorIcon
                type="Feather"
                name="eye"
                size={wp(5)}
                color={COLORS.darkText}
              />
            </TouchableOpacity>
          ) : (
            <Text style={styles.emptyDocText}>No identity document uploaded</Text>
          )}
        </ScrollView>
      )}

      {guardDetail ? (
        <View style={styles.bottomFooter}>
          <SubmitButton
            title="Edit guard"
            onPress={handleEditPress}
            containerStyle={styles.editButtonContainer}
          />
        </View>
      ) : null}

      <Modal
        visible={previewVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setPreviewVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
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
            {identityProof ? (
              <Image
                source={{ uri: identityProof }}
                style={styles.modalImage}
                resizeMode="contain"
              />
            ) : null}
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default GuardDetailScreen;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  headerWrapper: {
    paddingHorizontal: wp(5),
    paddingTop: Platform.OS === 'ios' ? hp(0.8) : 0,
    backgroundColor: COLORS.white,
  },
  centerState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: wp(6),
  },
  errorText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: hp(2),
  },
  retryButton: {
    paddingHorizontal: wp(6),
    paddingVertical: hp(1.1),
    borderRadius: wp(2.5),
    backgroundColor: COLORS.primary,
  },
  retryButtonText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.white,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: wp(5),
    paddingTop: hp(1.5),
    paddingBottom: hp(4),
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
  },
  nameText: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
  },
  codeText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.textSecondary,
    marginTop: hp(0.4),
  },
  statusBadge: {
    paddingHorizontal: wp(3),
    paddingVertical: hp(0.45),
    borderRadius: wp(4),
  },
  activeBadge: {
    backgroundColor: COLORS.approvalChipActiveBg,
  },
  inactiveBadge: {
    backgroundColor: COLORS.lightGrey,
  },
  statusBadgeText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.minTiny,
  },
  activeBadgeText: {
    color: COLORS.approvalChipActiveText,
  },
  inactiveBadgeText: {
    color: COLORS.textSecondary,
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
    gap: wp(4),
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
    flexShrink: 1,
    textAlign: 'right',
  },
  documentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: hp(0.6),
  },
  docLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: wp(3),
  },
  docThumbnail: {
    width: wp(10),
    height: wp(10),
    borderRadius: wp(2),
    backgroundColor: COLORS.avatarBg,
    marginRight: wp(3),
  },
  docInfo: {
    flex: 1,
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
  emptyDocText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
  },
  bottomFooter: {
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.cardBorder,
    paddingHorizontal: wp(5),
    paddingTop: hp(1.4),
    paddingBottom: Platform.OS === 'ios' ? hp(3) : hp(2),
  },
  editButtonContainer: {
    paddingTop: 0,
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
