import React from 'react';
import {
  StyleProp,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import { IncidentItemData } from './types';

export interface IncidentCardProps {
  incident: IncidentItemData;
  onPress?: (incident: IncidentItemData) => void;
  showDivider?: boolean;
  containerStyle?: StyleProp<ViewStyle>;
}

const IncidentCard: React.FC<IncidentCardProps> = ({
  incident,
  onPress,
  showDivider = true,
  containerStyle,
}) => {
  const isOpen = incident.status === 'open';

  return (
    <TouchableOpacity
      activeOpacity={0.75}
      onPress={() => onPress?.(incident)}
      style={[
        styles.card,
        showDivider && styles.dashedDivider,
        containerStyle,
      ]}
    >
      <View style={styles.topRow}>
        <Text style={styles.titleText} numberOfLines={2}>
          {incident.title}
        </Text>
        <View
          style={[
            styles.badge,
            isOpen ? styles.openBadge : styles.closedBadge,
          ]}
        >
          <Text
            style={[
              styles.badgeText,
              isOpen ? styles.openBadgeText : styles.closedBadgeText,
            ]}
          >
            {isOpen ? 'Open' : 'Closed'}
          </Text>
        </View>
      </View>

      <Text style={styles.guardText}>
        Guard: {incident.guardName} · {incident.gate}
      </Text>

      <Text style={styles.timeText}>{incident.timestamp}</Text>
    </TouchableOpacity>
  );
};

export default IncidentCard;

const styles = StyleSheet.create({
  card: {
    paddingVertical: hp(2),
    backgroundColor: COLORS.white,
  },
  dashedDivider: {
    borderBottomWidth: 1,
    borderStyle: 'dashed',
    borderColor: COLORS.dashedBorder,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: wp(3),
  },
  titleText: {
    flex: 1,
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
  },
  badge: {
    paddingHorizontal: wp(3),
    paddingVertical: hp(0.45),
    borderRadius: wp(4),
  },
  openBadge: {
    backgroundColor: COLORS.ownerWaitingBg,
  },
  closedBadge: {
    backgroundColor: COLORS.approvalChipActiveBg,
  },
  badgeText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
  },
  openBadgeText: {
    color: COLORS.ownerWaitingText,
  },
  closedBadgeText: {
    color: COLORS.approvalChipActiveText,
  },
  guardText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.charcoalText,
    marginTop: hp(0.6),
  },
  timeText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.textSecondary,
    marginTop: hp(0.8),
  },
});
