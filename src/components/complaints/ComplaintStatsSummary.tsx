import React from 'react';
import { StyleSheet, Text, View, StyleProp, ViewStyle } from 'react-native';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';

export type ComplaintStatVariant = 'default' | 'open' | 'in_progress' | 'overdue';

export interface ComplaintStatCardProps {
  count: string | number;
  label: string;
  isAlert?: boolean;
  variant?: ComplaintStatVariant;
  countColor?: string;
  backgroundColor?: string;
  borderColor?: string;
  containerStyle?: StyleProp<ViewStyle>;
}

const getVariantColors = (
  variant: ComplaintStatVariant,
  isAlert: boolean,
) => {
  const resolvedVariant: ComplaintStatVariant =
    variant !== 'default' ? variant : isAlert ? 'overdue' : 'default';

  switch (resolvedVariant) {
    case 'open':
      return {
        backgroundColor: COLORS.badgeWarningBg,
        borderColor: COLORS.approvalPeachBorder,
        countColor: COLORS.badgeWarningText,
        labelColor: COLORS.badgeWarningText,
      };
    case 'in_progress':
      return {
        backgroundColor: COLORS.badgeGreenBg,
        borderColor: COLORS.applicantMintBorder,
        countColor: COLORS.approvalChipActiveText,
        labelColor: COLORS.approvalChipActiveText,
      };
    case 'overdue':
      return {
        backgroundColor: COLORS.badgeUrgentBg,
        borderColor: COLORS.sosGradientStart,
        countColor: COLORS.badgeUrgentText,
        labelColor: COLORS.badgeUrgentText,
      };
    case 'default':
    default:
      return {
        backgroundColor: COLORS.white,
        borderColor: COLORS.cardBorder,
        countColor: COLORS.darkText,
        labelColor: COLORS.textSecondary,
      };
  }
};

const ComplaintStatCard: React.FC<ComplaintStatCardProps> = ({
  count,
  label,
  isAlert = false,
  variant = 'default',
  countColor,
  backgroundColor,
  borderColor,
  containerStyle,
}) => {
  const formattedCount =
    typeof count === 'number' ? count.toString().padStart(2, '0') : count;
  const palette = getVariantColors(variant, isAlert);

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: backgroundColor ?? palette.backgroundColor,
          borderColor: borderColor ?? palette.borderColor,
        },
        containerStyle,
      ]}
    >
      <Text
        style={[
          styles.countText,
          { color: countColor ?? palette.countColor },
        ]}
      >
        {formattedCount}
      </Text>
      <Text style={[styles.labelText, { color: palette.labelColor }]}>
        {label}
      </Text>
    </View>
  );
};

export interface ComplaintStatsSummaryProps {
  openCount?: number;
  inProgressCount?: number;
  overdueCount?: number;
  containerStyle?: StyleProp<ViewStyle>;
}

export const ComplaintStatsSummary: React.FC<ComplaintStatsSummaryProps> = ({
  openCount = 3,
  inProgressCount = 2,
  overdueCount = 1,
  containerStyle,
}) => {
  return (
    <View style={[styles.summaryRow, containerStyle]}>
      <ComplaintStatCard count={openCount} label="Open" variant="open" />
      <ComplaintStatCard
        count={inProgressCount}
        label="In Progress"
        variant="in_progress"
      />
      <ComplaintStatCard
        count={overdueCount}
        label="Overdue"
        variant="overdue"
        isAlert
      />
    </View>
  );
};

export default ComplaintStatCard;

const styles = StyleSheet.create({
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: wp(3),
    width: '100%',
  },
  card: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: wp(4),
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    paddingVertical: hp(2),
    paddingHorizontal: wp(2),
    alignItems: 'center',
    justifyContent: 'center',
  },
  countText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.h4,
    lineHeight: FONTSIZE.h4 * 1.2,
  },
  labelText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
    marginTop: hp(0.4),
  },
});
