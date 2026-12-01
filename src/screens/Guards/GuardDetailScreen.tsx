import React from 'react';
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
import { NoticeHeader } from '../../components/notices';
import { GuardItemData } from '../../components/guards';
import VectorIcon from '../../components/elements/VectorIcon';
import { GUARD_DETAIL_SCREEN } from '../../navigations/url';
import { SCREENPARAMS } from '../../navigations/types';

const FALLBACK_GUARD: GuardItemData = {
  id: 'grd-fallback',
  guardCode: 'GRD-00X',
  name: 'Sunita Devi',
  gate: 'Main Gate',
  shift: 'Morning',
  isOnDuty: true,
  mobile: '98XXX 12345',
  submittedDate: '20 Nov 2026',
  workingDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
  documentName: 'Identity document.pdf',
  documentType: 'Aadhaar Card',
};

const GuardDetailScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<SCREENPARAMS>>();
  const route =
    useRoute<RouteProp<SCREENPARAMS, typeof GUARD_DETAIL_SCREEN>>();
  const guard = route.params?.guard ?? FALLBACK_GUARD;

  return (
    <View style={styles.screen}>
      <View style={styles.headerWrapper}>
        <NoticeHeader
          title="Helper application"
          onBackPress={() => navigation.goBack()}
        />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.profileRow}>
          <View style={styles.avatarBox} />
          <View style={styles.profileInfo}>
            <Text style={styles.nameText}>{guard.name}</Text>
            <Text style={styles.codeText}>Guard ID: {guard.guardCode}</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>PERSONAL DETAILS</Text>
        <View style={styles.detailsBlock}>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Mobile</Text>
            <Text style={styles.detailValue}>{guard.mobile}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Role</Text>
            <Text style={styles.detailValue}>Guard</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Submitted</Text>
            <Text style={styles.detailValue}>{guard.submittedDate}</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>IDENTITY DOCUMENT</Text>
        <TouchableOpacity
          activeOpacity={0.75}
          onPress={() =>
            Alert.alert(
              guard.documentName ?? 'Identity document.pdf',
              `Document Type: ${guard.documentType ?? 'Aadhaar Card'}`,
            )
          }
          style={styles.documentRow}
        >
          <View style={styles.docLeft}>
            <View style={styles.docIconCircle} />
            <View>
              <Text style={styles.docTitle}>
                {guard.documentName ?? 'Identity document.pdf'}
              </Text>
              <Text style={styles.docSubtitle}>
                {guard.documentType ?? 'Aadhaar Card'}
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
      </ScrollView>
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
    paddingTop: hp(0.8),
    backgroundColor: COLORS.white,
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
});
