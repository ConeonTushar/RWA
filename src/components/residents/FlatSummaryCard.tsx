import React from 'react';
import { StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';

export interface FlatSummaryCardProps {
  flatTitle: string;
  subtitle: string;
  residentsCount: number;
  vehiclesCount: number;
  visitorsTodayCount: number;
  containerStyle?: StyleProp<ViewStyle>;
}

const FlatSummaryCard: React.FC<FlatSummaryCardProps> = ({
  flatTitle,
  subtitle,
  residentsCount,
  vehiclesCount,
  visitorsTodayCount,
  containerStyle,
}) => {
  const stats = [
    { label: 'Residents', value: residentsCount },
    { label: 'Vehicles', value: vehiclesCount },
    { label: 'Visitors today', value: visitorsTodayCount },
  ];

  return (
    <View style={[styles.card, containerStyle]}>
      <LinearGradient
        colors={[COLORS.applicantMintStart, COLORS.applicantMintEnd]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      <Text style={styles.flatTitle}>{flatTitle}</Text>
      <Text style={styles.subtitleText}>{subtitle}</Text>

      <View style={styles.statsRow}>
        {stats.map(stat => (
          <View key={stat.label} style={styles.statBox}>
            <Text style={styles.statLabel} numberOfLines={1}>
              {stat.label}
            </Text>
            <Text style={styles.statValue}>{stat.value}</Text>
          </View>
        ))}
      </View>
    </View>
  );
};

export default FlatSummaryCard;

const styles = StyleSheet.create({
  card: {
    width: '100%',
    borderRadius: wp(4),
    borderWidth: 1.2,
    borderColor: COLORS.applicantMintBorder,
    overflow: 'hidden',
    paddingHorizontal: wp(4),
    paddingVertical: hp(1.8),
  },
  flatTitle: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
  },
  subtitleText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.textSecondary,
    marginTop: hp(0.25),
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: hp(1.6),
    gap: wp(2.5),
  },
  statBox: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: wp(2.5),
    paddingVertical: hp(1.1),
    paddingHorizontal: wp(2),
    alignItems: 'center',
    justifyContent: 'center',
  },
  statLabel: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.vtiny + 1,
    color: COLORS.textSecondary,
  },
  statValue: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
    marginTop: hp(0.35),
  },
});
