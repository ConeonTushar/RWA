import React from 'react';
import { StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';

export interface ReportAuthorCardProps {
  name: string;
  metaText: string;
  containerStyle?: StyleProp<ViewStyle>;
}

const ReportAuthorCard: React.FC<ReportAuthorCardProps> = ({
  name,
  metaText,
  containerStyle,
}) => {
  return (
    <LinearGradient
      colors={[COLORS.applicantMintStart, COLORS.applicantMintEnd]}
      start={{ x: 0.5, y: 0 }}
      end={{ x: 0.5, y: 1 }}
      style={[styles.card, containerStyle]}
    >
      <View style={styles.content}>
        <View style={styles.avatar} />
        <View style={styles.infoColumn}>
          <Text style={styles.nameText}>{name}</Text>
          <Text style={styles.metaText}>{metaText}</Text>
        </View>
      </View>
    </LinearGradient>
  );
};

export default ReportAuthorCard;

const styles = StyleSheet.create({
  card: {
    width: '100%',
    height: hp(11),
    alignItems: 'center',
    borderRadius: wp(4),
    borderWidth: 1,
    borderColor: COLORS.applicantMintBorder,
  },
  content: {
    flexDirection: 'row',
    paddingHorizontal: wp(4.5),
    paddingVertical: hp(2),
  },
  avatar: {
    width: wp(12),
    height: wp(12),
    borderRadius: wp(6),
    backgroundColor: COLORS.avatarBg,
    marginRight: wp(3.5),
  },
  infoColumn: {
    flex: 1,
  },
  nameText: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
  },
  metaText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.textSecondary,
    marginTop: hp(0.4),
  },
});
