import React, { useMemo } from 'react';
import {
  Alert,
  Linking,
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
import {
  DetailKeyValueRow,
  SubmittedDocumentCard,
} from '../../components/approvals';
import SubmitButton from '../../components/elements/SubmitButton';
import {
  FlatResidentDetailData,
  FlatSummaryCard,
  ResidentSectionRow,
} from '../../components/residents';
import { RESIDENT_DETAIL_SCREEN } from '../../navigations/url';
import { SCREENPARAMS } from '../../navigations/types';

type ResidentDetailRouteProp = RouteProp<
  SCREENPARAMS,
  typeof RESIDENT_DETAIL_SCREEN
>;

const buildFlatDetail = (
  flatNumber = 'B-402',
  tower = 'Tower B',
  residentName = 'Rahul Sharma',
  phone = '+91 98765 43210',
): FlatResidentDetailData => ({
  flatNumber: `Flat ${flatNumber}`,
  societySubtitle: `${tower} · Green Meadows Society`,
  residentsCount: 2,
  vehiclesCount: 2,
  visitorsTodayCount: 3,
  owners: [
    {
      id: 'owner-1',
      name: residentName,
      subtitle: 'Owner · Active',
      phone,
    },
  ],
  tenants: [
    {
      id: 'tenant-1',
      name: residentName,
      subtitle: 'Tenant · Active',
      phone,
    },
  ],
  familyMembers: [
    {
      id: 'family-1',
      name: 'Priya Sharma',
      subtitle: 'Family member · Active',
    },
    {
      id: 'family-2',
      name: residentName,
      subtitle: 'Family member · Active',
    },
  ],
  vehicles: [
    {
      id: 'veh-1',
      registrationNumber: 'HR 26 AB 1234',
      vehicleType: 'Car',
    },
  ],
  dailyHelp: [
    {
      id: 'help-1',
      name: residentName,
      subtitle: 'Housekeeping',
    },
  ],
  outstandingDues: '₹2,500',
  openTickets: '45',
  todaysVisitors: '03',
  documents: [
    {
      id: 'doc-1',
      title: 'Ownership document',
      subtitle: 'PDF document',
    },
    {
      id: 'doc-2',
      title: 'Address proof',
      subtitle: 'PDF document',
    },
  ],
  primaryPhone: phone,
});

const ResidentDetailScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<SCREENPARAMS>>();
  const route = useRoute<ResidentDetailRouteProp>();
  const resident = route.params?.resident;

  const detail = useMemo(
    () =>
      buildFlatDetail(
        resident?.flatNumber || 'B-402',
        resident?.tower || 'Tower B',
        resident?.name || 'Rahul Sharma',
        resident?.phone || '+91 98765 43210',
      ),
    [resident],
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
      Alert.alert('Message', `Unable to open messaging for ${detail.primaryPhone}`);
    });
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
      >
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
                Alert.alert(owner.name, `${owner.subtitle}\n${detail.flatNumber}`)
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
                Alert.alert(tenant.name, `${tenant.subtitle}\n${detail.flatNumber}`)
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
                Alert.alert(member.name, `${member.subtitle}\n${detail.flatNumber}`)
              }
            />
          ))}
        </View>

        {/* VEHICLES */}
        <View style={[styles.sectionBlock, styles.dashedDivider]}>
          <Text style={styles.sectionTitle}>VEHICLES</Text>
          {detail.vehicles.map(vehicle => (
            <View key={vehicle.id} style={styles.vehicleRow}>
              <Text style={styles.vehicleNumber}>
                {vehicle.registrationNumber}
              </Text>
              <Text style={styles.vehicleType}>{vehicle.vehicleType}</Text>
            </View>
          ))}
        </View>

        {/* DAILY HELP */}
        <View style={[styles.sectionBlock, styles.dashedDivider]}>
          <Text style={styles.sectionTitle}>DAILY HELP</Text>
          {detail.dailyHelp.map(helper => (
            <ResidentSectionRow
              key={helper.id}
              member={helper}
              showChevron={false}
            />
          ))}
        </View>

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
          <DetailKeyValueRow
            label="Open tickets"
            value={detail.openTickets}
          />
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
              onViewPress={() =>
                Alert.alert(doc.title, `${doc.subtitle} preview`)
              }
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

        <TouchableOpacity
          activeOpacity={0.7}
          onPress={handleDeactivate}
          style={styles.deactivateBtn}
          hitSlop={{ top: 8, bottom: 8, left: 16, right: 16 }}
        >
          <Text style={styles.deactivateText}>Deactivate</Text>
        </TouchableOpacity>
      </ScrollView>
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
    paddingTop: hp(0.8),
    backgroundColor: COLORS.white,
  },
  scrollContent: {
    paddingHorizontal: wp(5),
    paddingTop: hp(1),
    paddingBottom: hp(5),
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
});
