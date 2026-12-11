import React from 'react';
import { StyleSheet, Text, View, StyleProp, ViewStyle } from 'react-native';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp } from '../../utils/helper';
import { DashedDivider, FlatStatusBadge } from './MoneyCommon';
import { MonthlyLedgerEntry, MonthlyLedgerOutstandingDetail } from './types';

const getDetailAmountColor = (
  detail: MonthlyLedgerOutstandingDetail,
): string => {
  const isWaiver = detail.type?.toLowerCase() === 'waiver';
  const status = detail.status?.toLowerCase();
  if (isWaiver && status === 'approved') {
    return COLORS.badgeGreenText;
  }
  if (isWaiver && status === 'pending') {
    return COLORS.approvalAmberText;
  }
  if (isWaiver && status === 'rejected') {
    return COLORS.black;
  }
  return COLORS.badgeUrgentText;
};

export interface MonthlyLedgerItemProps {
  entry: MonthlyLedgerEntry;
  showDivider?: boolean;
  containerStyle?: StyleProp<ViewStyle>;
}

const MonthlyLedgerItem: React.FC<MonthlyLedgerItemProps> = ({
  entry,
  showDivider = true,
  containerStyle,
}) => {
  return (
    <View style={containerStyle}>
      <View style={styles.container}>
        {/* Month Header + Status Pill */}
        <View style={styles.headerRow}>
          <Text style={styles.monthTitle}>{entry.month}</Text>
          <FlatStatusBadge status={entry.status} statusId={entry.statusId} />
        </View>

        {/* Maintenance Charge */}
        <View style={styles.lineRow}>
          <Text style={styles.lineLabel}>Maintenance charge</Text>
          <Text style={styles.chargeAmount}>{entry.maintenanceCharge}</Text>
        </View>

        {/* Payment Received */}
        <View style={styles.lineRow}>
          <Text style={styles.lineLabel}>Payment received</Text>
          <Text style={styles.paymentAmount}>{entry.paymentReceived}</Text>
        </View>

        {/* Outstanding Details Breakdown */}
        {entry.outstandingDetails && entry.outstandingDetails.length > 0 && (
          <View style={styles.detailsContainer}>
            <Text style={styles.detailsHeading}>Outstanding details</Text>
            {entry.outstandingDetails.map((detail, index) => (
              <View key={`${detail.title}-${index}`} style={styles.detailRow}>
                <View style={styles.detailInfo}>
                  <Text style={styles.detailTitle}>{detail.title}</Text>
                  <Text style={styles.detailDate}>{detail.date}</Text>
                </View>
                <Text
                  style={[
                    styles.detailAmount,
                    { color: getDetailAmountColor(detail) },
                  ]}
                >
                  {detail.amount}
                </Text>
              </View>
            ))}
          </View>
        )}
        {/* Month Balance */}
        <Text style={styles.balanceLabel}>{entry.balanceLabel}</Text>
        <Text style={styles.balanceValue}>{entry.balanceAmount}</Text>
      </View>

      {showDivider && <DashedDivider />}
    </View>
  );
};

export default MonthlyLedgerItem;

const styles = StyleSheet.create({
  container: {
    width: '100%',
    paddingVertical: hp(2),
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: hp(1.5),
  },
  monthTitle: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
  },
  lineRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: hp(1),
  },
  lineLabel: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
  },
  chargeAmount: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.badgeUrgentText,
  },
  paymentAmount: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.badgeGreenText,
  },
  balanceLabel: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.darkText,
    marginTop: hp(0.6),
  },
  balanceValue: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.l1,
    color: COLORS.darkText,
    marginTop: hp(0.4),
  },
  detailsContainer: {
    marginTop: hp(1.4),
    paddingTop: hp(1.2),
    borderTopWidth: 1,
    borderTopColor: COLORS.statCardBorder,
  },
  detailsHeading: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: hp(0.8),
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: hp(0.5),
  },
  detailInfo: {
    flex: 1,
    paddingRight: 12,
  },
  detailTitle: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.darkText,
  },
  detailDate: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.vtiny,
    color: COLORS.textSecondary,
    marginTop: hp(0.15),
  },
  detailAmount: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.badgeUrgentText,
  },
});
