import React, { useState } from 'react';
import {
  Alert,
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
import SubmitButton from '../../components/elements/SubmitButton';
import VectorIcon from '../../components/elements/VectorIcon';
import { HelperApplicationData } from '../../components/blocklist';
import {
  HELPER_ACCESS_PASS_SCREEN,
  HELPER_APPLICATION_SCREEN,
} from '../../navigations/url';
import { SCREENPARAMS } from '../../navigations/types';

const FALLBACK_APPLICATION: HelperApplicationData = {
  id: 'app-1',
  applicationCode: 'DH-0012',
  name: 'Sunita Devi',
  submittedBy: 'Flat B-402',
  mobile: '98XXX 12345',
  role: 'Housekeeping',
  flatsServed: 'B-402, B-403',
  submittedDate: '20 Nov 2026',
  status: 'pending',
  documentName: 'Identity document.pdf',
  documentType: 'Aadhaar Card',
};

const HelperApplicationScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<SCREENPARAMS>>();
  const route =
    useRoute<RouteProp<SCREENPARAMS, typeof HELPER_APPLICATION_SCREEN>>();

  const application = route.params?.application ?? FALLBACK_APPLICATION;
  const [status, setStatus] = useState(application.status);

  const handleApprove = () => {
    setStatus('approved');
    Alert.alert('Helper approved', `${application.name} has been approved.`, [
      { text: 'OK', onPress: () => navigation.goBack() },
    ]);
  };

  const handleReject = () => {
    setStatus('rejected');
    Alert.alert(
      'Application rejected',
      `${application.name}'s application has been rejected.`,
      [{ text: 'OK', onPress: () => navigation.goBack() }],
    );
  };

  const handleRestrictEntry = () => {
    Alert.alert(
      'Restrict Entry',
      `Are you sure you want to restrict entry for ${application.name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Restrict',
          style: 'destructive',
          onPress: () => {
            setStatus('rejected');
            Alert.alert(
              'Entry restricted',
              `${application.name} has been restricted from society entry.`,
            );
          },
        },
      ],
    );
  };

  const handleShowQR = () => {
    navigation.navigate(HELPER_ACCESS_PASS_SCREEN, {
      passData: {
        name: application.name,
        role: application.role,
        helperId: application.applicationCode,
        societyName: 'Omaxe Palm Residences',
        workingDays: 'Mon – Sat',
        statusText: status === 'rejected' ? 'Pass Restricted' : 'Pass Active',
        application,
      },
    });
  };
  const statusLabel =
    status === 'approved'
      ? 'Approved'
      : status === 'rejected'
      ? 'Rejected'
      : 'Pending review';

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
              : status === 'rejected'
              ? styles.rejectedBadge
              : styles.pendingBadge,
          ]}
        >
          <Text
            style={[
              styles.statusBadgeText,
              status === 'approved'
                ? styles.approvedText
                : status === 'rejected'
                ? styles.rejectedText
                : styles.pendingText,
            ]}
          >
            {statusLabel}
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.profileRow}>
          <View style={styles.avatarBox} />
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
            activeOpacity={0.7}
            onPress={handleShowQR}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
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
          onPress={() =>
            Alert.alert(
              application.documentName,
              `Document Type: ${application.documentType}`,
            )
          }
          style={styles.documentRow}
        >
          <View style={styles.docLeft}>
            <View style={styles.docIconCircle} />
            <View>
              <Text style={styles.docTitle}>{application.documentName}</Text>
              <Text style={styles.docSubtitle}>
                {application.documentType}
              </Text>
            </View>
          </View>
          <VectorIcon
            type="Feather"
            name="eye"
            size={wp(5)}
            color={COLORS.darkText}
          />
        </TouchableOpacity>

        <View style={styles.actionsContainer}>
          <SubmitButton
            title="Approve helper"
            onPress={handleApprove}
            containerStyle={styles.noTopPadding}
          />
          <SubmitButton
            title="Rejected application"
            variant="outline"
            onPress={handleReject}
            containerStyle={styles.secondaryBtnContainer}
          />
          <SubmitButton
            title="Restrict entry"
            onPress={handleRestrictEntry}
            containerStyle={styles.restrictBtnContainer}
          />
        </View>
      </ScrollView>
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
    paddingTop: hp(2),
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
    paddingRight: wp(2),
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
    paddingVertical: hp(0.6),
    marginBottom: hp(3.5),
  },
  docLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  docIconCircle: {
    width: wp(9.5),
    height: wp(9.5),
    borderRadius: wp(4.75),
    backgroundColor: COLORS.avatarBg,
    marginRight: wp(3),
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
  actionsContainer: {
    marginTop: hp(1),
  },
  noTopPadding: {
    paddingTop: 0,
  },
  secondaryBtnContainer: {
    paddingTop: hp(1.4),
  },
  restrictBtnContainer: {
    paddingTop: hp(2.4),
  },
});
