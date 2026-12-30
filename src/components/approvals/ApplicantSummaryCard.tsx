import React from 'react';
import {
  Image,
  StyleSheet,
  Text,
  View,
  StyleProp,
  ViewStyle,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import ApprovalStatusBadge, { BadgeVariant } from './ApprovalStatusBadge';
import VectorIcon from '../elements/VectorIcon';

export interface ApplicantSummaryCardProps {
  name: string;
  role: string;
  status?: string;
  statusVariant?: BadgeVariant;
  imageUrl?: string | null;
  containerStyle?: StyleProp<ViewStyle>;
}

const ApplicantSummaryCard: React.FC<ApplicantSummaryCardProps> = ({
  name,
  role,
  status = 'Applicant',
  statusVariant,
  imageUrl,
  containerStyle,
}) => {
  return (
    <View style={[styles.card, containerStyle]}>
      <LinearGradient
        colors={[COLORS.applicantMintStart, COLORS.applicantMintEnd]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      {/* Rounded square avatar */}
      <View style={styles.avatarPlaceholder}>
        {imageUrl ? (
          <Image source={{ uri: imageUrl }} style={styles.avatarImage} />
        ) : (
          <VectorIcon
            type="Feather"
            name="user"
            size={wp(7.5)}
            color={COLORS.textSecondary}
          />
        )}
      </View>

      {/* Text info */}
      <View style={styles.textContainer}>
        <Text style={styles.nameText} numberOfLines={1}>
          {name}
        </Text>
        <Text style={styles.roleText} numberOfLines={1}>
          {role}
        </Text>
        {statusVariant ? (
          <View style={styles.statusBadgeRow}>
            <ApprovalStatusBadge label={status} variant={statusVariant} />
          </View>
        ) : (
          <Text style={styles.statusText} numberOfLines={1}>
            {status}
          </Text>
        )}
      </View>
    </View>
  );
};

export default ApplicantSummaryCard;

const styles = StyleSheet.create({
  card: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: wp(4),
    borderWidth: 1.2,
    borderColor: COLORS.applicantMintBorder,
    overflow: 'hidden',
    paddingHorizontal: wp(4),
    paddingVertical: hp(1.8),
  },
  avatarPlaceholder: {
    width: wp(16),
    height: wp(16),
    borderRadius: wp(3.8),
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    marginRight: wp(3.5),
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  textContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  nameText: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
  },
  roleText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
    marginTop: hp(0.3),
  },
  statusText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
    marginTop: hp(0.2),
  },
  statusBadgeRow: {
    flexDirection: 'row',
    marginTop: hp(0.5),
  },
});
