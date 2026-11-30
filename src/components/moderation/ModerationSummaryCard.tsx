import React from 'react';
import { StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';

export interface ModerationSummaryCardProps {
  label?: string;
  count: number;
  containerStyle?: StyleProp<ViewStyle>;
}

const ModerationSummaryCard: React.FC<ModerationSummaryCardProps> = ({
  label = 'Items awaiting review',
  count,
  containerStyle,
}) => {
  const formattedCount = count < 10 ? `0${count}` : `${count}`;

  return (
    <LinearGradient
      colors={[COLORS.applicantMintStart, COLORS.applicantMintEnd]}
      start={{ x: 0.5, y: 0 }}
      end={{ x: 0.5, y: 1 }}
      style={[styles.card, containerStyle]}
    >
      <View style={styles.content}>
        <Text style={styles.labelText}>{label}</Text>
        <Text style={styles.countText}>{formattedCount}</Text>
      </View>
    </LinearGradient>
  );
};

export default ModerationSummaryCard;

const styles = StyleSheet.create({
  card: {
    width: '100%',
    height: hp(11),
    borderRadius: wp(4),
    borderWidth: 1,
    borderColor: COLORS.applicantMintBorder,
  },
  content: {
    paddingHorizontal: wp(4.5),
    paddingVertical: hp(2),
  },
  labelText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
  },
  countText: {
    fontFamily: FONTS.BOLD_OUTFIT,
    fontSize: FONTSIZE.h4,
    color: COLORS.darkText,
    marginTop: hp(0.6),
  },
});
