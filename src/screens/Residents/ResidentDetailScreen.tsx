import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Linking,
  Modal,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Platform,
} from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import { NoticeHeader } from '../../components/notices';
import {
  DetailKeyValueRow,
  SubmittedDocumentCard,
} from '../../components/approvals';
import SubmitButton from '../../components/elements/SubmitButton';
import VectorIcon from '../../components/elements/VectorIcon';
import {
  FlatResidentDetailData,
  FlatSummaryCard,
  ResidentSectionRow,
} from '../../components/residents';
import { RESIDENT_DETAIL_SCREEN } from '../../navigations/url';
import { SCREENPARAMS } from '../../navigations/types';
import { useAppDispatch, useAppSelector } from '../../stores/hooks';
import { selectSocietyId } from '../Onboarding/Services/Auth.selector';
import {
  selectResidentDetailLoading,
  selectSelectedResident,
} from './Services/ResidentsSelectors';
import {
  clearSelectedResident,
  fetchResidentUserDetail,
} from './Services/ResidentsSlices';
import {
  ResidentDetailApiData,
  ResidentDetailMemberApi,
} from './Services/ResidentsTypes';
import {
  ResidentItemData,
  ResidentMemberData,
} from '../../components/residents';

type ResidentDetailRouteProp = RouteProp<
  SCREENPARAMS,
  typeof RESIDENT_DETAIL_SCREEN
>;

const capitalizeLabel = (value: string): string =>
  value ? value.charAt(0).toUpperCase() + value.slice(1) : value;

const mapApiMember = (
  item: ResidentDetailMemberApi,
  index: number,
  fallbackRole: string,
): ResidentMemberData => {
  const role = capitalizeLabel(item.residentRole || item.role || fallbackRole);
  const status = capitalizeLabel(
    item.verificationStatus || item.status || 'Active',
  );
  return {
    id: String(item.id ?? `${fallbackRole.toLowerCase()}-${index}`),
    name: item.fullName || item.name || 'Unknown',
    subtitle: `${role} · ${status}`,
    phone: item.phone,
    profileImage: item.profilePhotoUrl || item.profileImage || undefined,
  };
};

const formatCountValue = (value?: number | string | null): string => {
  if (value === null || value === undefined || value === '') return '0';
  return String(value);
};

const formatCurrencyValue = (value?: number | string | null): string => {
  if (value === null || value === undefined || value === '') return '₹0';
  if (typeof value === 'string' && value.trim().startsWith('₹')) return value;
  return `₹${value}`;
};

const buildDetailFromApi = (
  apiUser: ResidentDetailApiData | null,
  fallback?: ResidentItemData,
): FlatResidentDetailData => {
  const rawFlat =
    apiUser?.flat?.flatNumber || apiUser?.flatNumber || fallback?.flatNumber;
  const flatNumber = rawFlat && rawFlat !== '-' ? `Flat ${rawFlat}` : 'Flat -';
  const tower =
    apiUser?.flat?.towerName || apiUser?.towerName || fallback?.tower;
  const societyName = apiUser?.flat?.societyName || apiUser?.societyName;
  const societySubtitle =
    [tower && tower !== '-' ? tower : null, societyName]
      .filter(Boolean)
      .join(' · ') || '-';

  const primaryName = apiUser?.name || fallback?.name || 'Resident';
  const primaryPhone =
    apiUser?.primaryContact || apiUser?.phone || fallback?.phone || '';
  const primaryRole =
    apiUser?.residentRole || fallback?.roleLabel || 'Resident';
  const primaryStatus =
    apiUser?.verificationStatus || fallback?.status || 'Active';
  const primaryImage =
    apiUser?.profilePhotoUrl || fallback?.profileImage || undefined;

  const isTenant = primaryRole.toLowerCase().includes('tenant');
  const primaryMember: ResidentMemberData = {
    id: String(apiUser?.id ?? fallback?.id ?? 'primary-1'),
    name: primaryName,
    subtitle: `${primaryRole} · ${primaryStatus}`,
    phone: primaryPhone,
    profileImage: primaryImage,
  };

  const owners: ResidentMemberData[] = Array.isArray(apiUser?.owners)
    ? apiUser.owners.map((m, i) => mapApiMember(m, i, 'Owner'))
    : isTenant
    ? []
    : [primaryMember];

  const tenants: ResidentMemberData[] = Array.isArray(apiUser?.tenants)
    ? apiUser.tenants.map((m, i) => mapApiMember(m, i, 'Tenant'))
    : isTenant
    ? [primaryMember]
    : [];

  const familyMembers: ResidentMemberData[] = Array.isArray(
    apiUser?.familyMembers,
  )
    ? apiUser.familyMembers.map((m, i) => mapApiMember(m, i, 'Family member'))
    : [];

  const memberVehicles = [
    ...(apiUser?.owners ?? []),
    ...(apiUser?.tenants ?? []),
    ...(apiUser?.familyMembers ?? []),
  ]
    .filter(m => Boolean(m.vehicleNumber))
    .map((m, i) => ({
      id: `member-veh-${m.id ?? i}`,
      registrationNumber: String(m.vehicleNumber),
      vehicleType: m.fullName || m.name || 'Vehicle',
    }));

  const vehicles = Array.isArray(apiUser?.vehicles)
    ? apiUser.vehicles.map((v, i) => ({
        id: String(v.id ?? `veh-${i}`),
        registrationNumber: v.registrationNumber || v.vehicleNumber || '-',
        vehicleType: v.vehicleType || v.type || 'Vehicle',
      }))
    : memberVehicles;

  const dailyHelp: ResidentMemberData[] = Array.isArray(apiUser?.dailyHelp)
    ? apiUser.dailyHelp.map((m, i) => mapApiMember(m, i, 'Daily Help'))
    : [];

  const documents = Array.isArray(apiUser?.documents)
    ? apiUser.documents.map((d, i) => ({
        id: String(d.id ?? `doc-${i}`),
        title: d.title || d.name || 'Document',
        subtitle: d.subtitle || d.documentType || d.type || 'Document',
        url:
          d.url ||
          d.file_url ||
          d.fileUrl ||
          d.imageUrl ||
          d.documentUrl ||
          undefined,
      }))
    : [];

  const residentsCount =
    apiUser?.summary?.residentsCount ??
    apiUser?.residentsCount ??
    (owners.length + tenants.length + familyMembers.length || 1);
  const vehiclesCount =
    apiUser?.summary?.vehiclesCount ??
    apiUser?.vehiclesCount ??
    vehicles.length;
  const visitorsTodayCount =
    apiUser?.summary?.visitorsTodayCount ??
    apiUser?.visitorsTodayCount ??
    (Number(apiUser?.visitorCount?.todaysVisitors ?? apiUser?.todaysVisitors) ||
      0);

  return {
    flatNumber,
    societySubtitle,
    residentsCount,
    vehiclesCount,
    visitorsTodayCount,
    owners,
    tenants,
    familyMembers,
    vehicles,
    dailyHelp,
    outstandingDues: formatCurrencyValue(
      apiUser?.financialOverview?.outstandingDues ?? apiUser?.outstandingDues,
    ),
    openTickets: formatCountValue(
      apiUser?.openComplaints?.openTickets ?? apiUser?.openTickets,
    ),
    todaysVisitors: formatCountValue(
      apiUser?.visitorCount?.todaysVisitors ??
        apiUser?.todaysVisitors ??
        apiUser?.summary?.visitorsTodayCount ??
        apiUser?.visitorsTodayCount,
    ),
    documents,
    primaryPhone,
  };
};

const ResidentDetailScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<SCREENPARAMS>>();
  const route = useRoute<ResidentDetailRouteProp>();
  const dispatch = useAppDispatch();
  const resident = route.params?.resident;

  const selectedResident = useAppSelector(selectSelectedResident);
  const detailLoading = useAppSelector(selectResidentDetailLoading);
  const societyId = useAppSelector(selectSocietyId);
  const [previewDoc, setPreviewDoc] = useState<{
    title: string;
    url: string;
  } | null>(null);

  const targetFlatId = resident?.flatId || resident?.id;
  const targetSocietyId = resident?.societyId || societyId;

  useEffect(() => {
    if (targetFlatId && targetSocietyId) {
      dispatch(
        fetchResidentUserDetail({
          flatId: targetFlatId,
          societyId: targetSocietyId,
        }),
      );
    }
    return () => {
      dispatch(clearSelectedResident());
    };
  }, [dispatch, targetFlatId, targetSocietyId]);

  const detail = useMemo(
    () => buildDetailFromApi(selectedResident, resident),
    [selectedResident, resident],
  );

  const handleCall = () => {
    const cleanPhone = detail.primaryPhone.replace(/\s+/g, '');
    Linking.openURL(`tel:${cleanPhone}`).catch(() => {
      Alert.alert('Call', `Unable to place call to ${detail.primaryPhone}`);
    });
  };

  const handleMessage = () => {
    const cleanPhone = detail.primaryPhone.replace(/\s+/g, '');
    Linking.openURL(`sms:${cleanPhone}`).catch(() => {
      Alert.alert(
        'Message',
        `Unable to open messaging for ${detail.primaryPhone}`,
      );
    });
  };

  const handleViewDocument = (title: string, url?: string) => {
    if (!url) {
      Alert.alert(title, 'No document image available');
      return;
    }
    setPreviewDoc({ title, url });
  };

  const handleDeactivate = () => {
    Alert.alert(
      'Deactivate Resident',
      `Are you sure you want to deactivate ${detail.flatNumber}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Deactivate',
          style: 'destructive',
          onPress: () => navigation.goBack(),
        },
      ],
    );
  };

  return (
    <View style={styles.screen}>
      <View style={styles.headerWrapper}>
        <NoticeHeader
          title="Residents Directory"
          onBackPress={() => navigation.goBack()}
        />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={detailLoading}
            onRefresh={() => {
              if (targetFlatId && targetSocietyId) {
                dispatch(
                  fetchResidentUserDetail({
                    flatId: targetFlatId,
                    societyId: targetSocietyId,
                  }),
                );
              }
            }}
            tintColor={COLORS.greenPrimary}
          />
        }
      >
        {detailLoading && !selectedResident && !resident ? (
          <View style={styles.loaderContainer}>
            <ActivityIndicator size="large" color={COLORS.greenPrimary} />
          </View>
        ) : null}
        <FlatSummaryCard
          flatTitle={detail.flatNumber}
          subtitle={detail.societySubtitle}
          residentsCount={detail.residentsCount}
          vehiclesCount={detail.vehiclesCount}
          visitorsTodayCount={detail.visitorsTodayCount}
          containerStyle={styles.summaryCardSpacing}
        />

        {/* OWNER */}
        <View style={[styles.sectionBlock, styles.dashedDivider]}>
          <Text style={styles.sectionTitle}>OWNER</Text>
          {detail.owners.map(owner => (
            <ResidentSectionRow
              key={owner.id}
              member={owner}
              onPress={() =>
                Alert.alert(
                  owner.name,
                  `${owner.subtitle}\n${detail.flatNumber}`,
                )
              }
            />
          ))}
        </View>

        {/* TENANTS */}
        <View style={[styles.sectionBlock, styles.dashedDivider]}>
          <Text style={styles.sectionTitle}>TENANTS</Text>
          {detail.tenants.map(tenant => (
            <ResidentSectionRow
              key={tenant.id}
              member={tenant}
              onPress={() =>
                Alert.alert(
                  tenant.name,
                  `${tenant.subtitle}\n${detail.flatNumber}`,
                )
              }
            />
          ))}
        </View>

        {/* FAMILY MEMBERS */}
        <View style={[styles.sectionBlock, styles.dashedDivider]}>
          <Text style={styles.sectionTitle}>FAMILY MEMBERS</Text>
          {detail.familyMembers.map(member => (
            <ResidentSectionRow
              key={member.id}
              member={member}
              onPress={() =>
                Alert.alert(
                  member.name,
                  `${member.subtitle}\n${detail.flatNumber}`,
                )
              }
            />
          ))}
        </View>

        {/* VEHICLES */}
        {/* <View style={[styles.sectionBlock, styles.dashedDivider]}>
          <Text style={styles.sectionTitle}>VEHICLES</Text>
          {detail.vehicles.map(vehicle => (
            <View key={vehicle.id} style={styles.vehicleRow}>
              <Text style={styles.vehicleNumber}>
                {vehicle.registrationNumber}
              </Text>
              <Text style={styles.vehicleType}>{vehicle.vehicleType}</Text>
            </View>
          ))}
        </View> */}

        {/* DAILY HELP */}
        {/* <View style={[styles.sectionBlock, styles.dashedDivider]}>
          <Text style={styles.sectionTitle}>DAILY HELP</Text>
          {detail.dailyHelp.map(helper => (
            <ResidentSectionRow
              key={helper.id}
              member={helper}
              showChevron={false}
            />
          ))}
        </View> */}

        {/* FINANCIAL OVERVIEW */}
        <View style={[styles.sectionBlock, styles.dashedDivider]}>
          <Text style={styles.sectionTitle}>FINANCIAL OVERVIEW</Text>
          <DetailKeyValueRow
            label="Outstanding dues"
            value={detail.outstandingDues}
          />
        </View>

        {/* OPEN COMPLAINTS */}
        <View style={[styles.sectionBlock, styles.dashedDivider]}>
          <Text style={styles.sectionTitle}>OPEN COMPLAINTS</Text>
          <DetailKeyValueRow label="Open tickets" value={detail.openTickets} />
        </View>

        {/* VISITOR COUNT */}
        <View style={[styles.sectionBlock, styles.dashedDivider]}>
          <Text style={styles.sectionTitle}>VISITOR COUNT</Text>
          <DetailKeyValueRow
            label="Today's visitors"
            value={detail.todaysVisitors}
          />
        </View>

        {/* DOCUMENTS */}
        <View style={styles.sectionBlock}>
          <Text style={styles.sectionTitle}>DOCUMENTS</Text>
          {detail.documents.map(doc => (
            <SubmittedDocumentCard
              key={doc.id}
              title={doc.title}
              subtitle={doc.subtitle}
              imageUrl={doc.url}
              onViewPress={() => handleViewDocument(doc.title, doc.url)}
            />
          ))}
        </View>

        {/* ACTION BUTTONS */}
        <View style={styles.actionsRow}>
          <SubmitButton
            title="Message"
            variant="outline"
            onPress={handleMessage}
            containerStyle={styles.halfBtnContainer}
            buttonStyle={styles.outlineBtn}
            textStyle={styles.outlineBtnText}
          />
          <SubmitButton
            title="Call"
            variant="primary"
            onPress={handleCall}
            containerStyle={styles.halfBtnContainer}
            buttonStyle={styles.darkBtn}
            textStyle={styles.darkBtnText}
          />
        </View>
      </ScrollView>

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

export default ResidentDetailScreen;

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
  scrollContent: {
    paddingHorizontal: wp(5),
    paddingTop: hp(1),
    paddingBottom: hp(5),
  },
  loaderContainer: {
    paddingVertical: hp(8),
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryCardSpacing: {
    marginBottom: hp(1.2),
  },
  sectionBlock: {
    paddingVertical: hp(1.6),
  },
  dashedDivider: {
    borderBottomWidth: 1,
    borderStyle: 'dashed',
    borderColor: COLORS.dashedBorder,
  },
  sectionTitle: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.minTiny,
    color: COLORS.darkText,
    letterSpacing: 0.5,
    marginBottom: hp(0.8),
  },
  vehicleRow: {
    paddingVertical: hp(0.4),
  },
  vehicleNumber: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
  },
  vehicleType: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.textSecondary,
    marginTop: hp(0.25),
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: wp(3),
    marginTop: hp(1.5),
  },
  halfBtnContainer: {
    flex: 1,
    paddingTop: 0,
  },
  outlineBtn: {
    height: hp(5.4),
    borderRadius: wp(3),
    borderColor: COLORS.darkBtn,
  },
  outlineBtnText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
  },
  darkBtn: {
    height: hp(5.4),
    borderRadius: wp(3),
    backgroundColor: COLORS.darkBtn,
  },
  darkBtnText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.white,
  },
  deactivateBtn: {
    alignSelf: 'center',
    marginTop: hp(2),
    paddingVertical: hp(0.8),
  },
  deactivateText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.darkText,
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
