import React from 'react';
import {
  Alert,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SubmitButton } from '../../components/elements';
import { DashedDivider, MoneyDetailHeader } from '../../components/money';
import { SCREENPARAMS } from '../../navigations/types';
import { BILL_PREVIEW_SCREEN } from '../../navigations/url';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';

interface DetailRowProps {
  label: string;
  value: string;
}

const DetailRow: React.FC<DetailRowProps> = ({ label, value }) => (
  <View style={styles.detailRow}>
    <Text style={styles.detailLabel}>{label}</Text>
    <Text style={styles.detailValue}>{value}</Text>
  </View>
);

const BillPreviewScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<SCREENPARAMS>>();
  const route =
    useRoute<RouteProp<SCREENPARAMS, typeof BILL_PREVIEW_SCREEN>>();
  const insets = useSafeAreaInsets();

  const params = route.params;
  const billTitle = params?.billTitle || 'Monthly Maintenance';
  const billType = params?.billType || 'Maintenance';
  const amount = params?.amount || '3,000';
  const billingScope = params?.billingScope || 'Entire Society';
  const block = params?.block;
  const flatNumber = params?.flatNumber;
  const description =
    params?.description || 'Monthly maintenance charges for December 2026';

  const scopeDisplay =
    billingScope === 'Individual' && block && flatNumber
      ? `${block} · Flat ${flatNumber}`
      : billingScope === 'Select Block' && block
        ? block
        : billingScope;

  const handlePublishBill = () => {
    Alert.alert(
      'Bill Published',
      `${billTitle} (₹${amount}) has been published for ${scopeDisplay}.`,
      [
        {
          text: 'OK',
          onPress: () => navigation.pop(3),
        },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.headerWrapper}>
        <MoneyDetailHeader
          title="Bill Preview"
          onBackPress={() => navigation.goBack()}
        />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, hp(3)) },
        ]}
      >
        {/* Top Summary */}
        <View style={styles.summaryRow}>
          <View style={styles.summaryLeft}>
            <Text style={styles.billTitleText}>{billTitle}</Text>
            <Text style={styles.amountText}>₹{amount}</Text>
            <Text style={styles.scopeText}>{scopeDisplay}</Text>
          </View>

          <View style={styles.typeBadge}>
            <Text style={styles.typeBadgeText}>{billType}</Text>
          </View>
        </View>

        <DashedDivider style={styles.dividerSpacing} />

        {/* Billing Details */}
        <Text style={styles.sectionTitle}>BILLING DETAILS</Text>
        <View style={styles.sectionBody}>
          <DetailRow
            label="Bill Date"
            value={params?.billDate || '01 December 2026'}
          />
          <DetailRow
            label="Due Date"
            value={params?.dueDate || '10 December 2026'}
          />
          <DetailRow
            label="Grace Period"
            value={params?.gracePeriod || '5 Days'}
          />
          <DetailRow
            label="Late Fee Type"
            value={params?.lateFeeType || 'Per Day Charge'}
          />
          <DetailRow
            label="Late Fee Amount"
            value={params?.lateFeeAmount || '₹50'}
          />
          <DetailRow
            label="Late Fee Starts"
            value={params?.lateFeeStarts || '16 December 2026'}
          />
          <DetailRow label="Description" value={description} />
        </View>

        <DashedDivider style={styles.dividerSpacing} />

        {/* Recurring Settings */}
        <Text style={styles.sectionTitle}>RECURRING SETTINGS</Text>
        <View style={styles.sectionBody}>
          <DetailRow label="Repeat Bill" value={params?.repeatBill || 'Yes'} />
          <DetailRow
            label="Repeat Frequency"
            value={params?.repeatFrequency || 'Every Month'}
          />
          <DetailRow
            label="Repeat Until"
            value={params?.repeatUntil || 'Until Cancelled'}
          />
        </View>

        {/* Action Buttons */}
        <View style={styles.buttonGroup}>
          <SubmitButton
            title="Publish Bill"
            onPress={handlePublishBill}
            containerStyle={styles.publishBtnContainer}
          />
          <SubmitButton
            title="Edit Bill"
            variant="outline"
            onPress={() => navigation.goBack()}
            containerStyle={styles.editBtnContainer}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default BillPreviewScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  headerWrapper: {
    paddingHorizontal: wp(4),
    paddingTop: hp(0.5),
  },
  scrollContent: {
    paddingHorizontal: wp(5),
    paddingTop: hp(1.5),
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  summaryLeft: {
    flex: 1,
    paddingRight: wp(3),
  },
  billTitleText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
  },
  amountText: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.h3,
    color: COLORS.darkText,
    marginTop: hp(0.6),
  },
  scopeText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
    marginTop: hp(0.4),
  },
  typeBadge: {
    paddingHorizontal: wp(3.5),
    paddingVertical: hp(0.6),
    borderRadius: wp(5),
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    backgroundColor: COLORS.white,
  },
  typeBadgeText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
  },
  dividerSpacing: {
    marginVertical: hp(2.4),
  },
  sectionTitle: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.darkText,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: hp(1.5),
  },
  sectionBody: {
    gap: hp(1.5),
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  detailLabel: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
    flex: 0.45,
  },
  detailValue: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.darkText,
    flex: 0.55,
    textAlign: 'right',
    lineHeight: hp(2.3),
  },
  buttonGroup: {
    marginTop: hp(3.5),
  },
  publishBtnContainer: {
    paddingTop: 0,
  },
  editBtnContainer: {
    paddingTop: hp(1.2),
  },
});
