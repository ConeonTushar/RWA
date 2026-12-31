import React from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  StyleProp,
  ViewStyle,
} from 'react-native';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { formatMoneyValue, hp, wp } from '../../utils/helper';
import VectorIcon, { IconType } from '../elements/VectorIcon';
import LinearGradient from 'react-native-linear-gradient';

export interface StatCardProps {
  title: string;
  value: string | number;
  subValue?: string;
  isMoney?: boolean;
  iconName?: string;
  iconType?: IconType;
  iconColor?: string;
  iconBgColor?: string;
  textColor?: string;
  backgroundColor?: string;
  borderColor?: string;
  gradientColors?: string[];
  onPress?: () => void;
  containerStyle?: StyleProp<ViewStyle>;
}

const isMoneyStat = (title: string, value: string | number): boolean => {
  if (typeof value === 'string' && value.trim().startsWith('₹')) {
    return true;
  }
  const lower = title.toLowerCase();
  return (
    lower.includes('due') ||
    lower.includes('collect') ||
    lower.includes('amount') ||
    lower.includes('revenue') ||
    lower.includes('expense')
  );
};

const getDefaultStatIcon = (title: string): string => {
  const lower = title.toLowerCase();
  if (lower.includes('approval')) return 'account-clock-outline';
  if (lower.includes('complaint')) return 'alert-circle-outline';
  if (
    lower.includes('due') ||
    lower.includes('collect') ||
    lower.includes('amount') ||
    lower.includes('revenue') ||
    lower.includes('expense')
  ) {
    return 'currency-inr';
  }
  if (lower.includes('visitor') || lower.includes('gate')) {
    return 'account-group-outline';
  }
  return 'chart-box-outline';
};

const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subValue,
  isMoney,
  iconName,
  iconType = 'MaterialCommunityIcons',
  iconColor,
  iconBgColor,
  textColor,
  backgroundColor,
  borderColor,
  gradientColors,
  onPress,
  containerStyle,
}) => {
  const shouldFormatMoney = isMoney ?? isMoneyStat(title, value);
  const displayValue = shouldFormatMoney ? formatMoneyValue(value) : value;
  const displaySubValue =
    subValue && shouldFormatMoney ? formatMoneyValue(subValue, '') : subValue;
  const resolvedIconName = iconName || getDefaultStatIcon(title);
  const hasGradient =
    Array.isArray(gradientColors) && gradientColors.length >= 2;
  return (
    <TouchableOpacity
      activeOpacity={onPress ? 0.75 : 1}
      onPress={onPress}
      style={[
        styles.card,
        backgroundColor ? { backgroundColor } : null,
        borderColor ? { borderColor } : null,
        containerStyle,
      ]}
    >
      {hasGradient ? (
        <LinearGradient
          colors={gradientColors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
      ) : null}

      {/* Top row: Circle placeholder/icon + Label */}
      <View style={styles.topRow}>
        <View
          style={[
            styles.circlePlaceholder,
            iconBgColor ? { backgroundColor: iconBgColor } : null,
          ]}
        >
          <VectorIcon
            type={iconType}
            name={resolvedIconName}
            size={20}
            color={iconColor || COLORS.textSecondary}
          />
        </View>
        <Text style={styles.titleText} numberOfLines={2}>
          {title}
        </Text>
      </View>

      {/* Bottom row: Primary stat value + optional subValue */}
      <View style={styles.valueRow}>
        <Text
          style={[styles.valueText, textColor ? { color: textColor } : null]}
        >
          {displayValue}
        </Text>
        {displaySubValue ? (
          <Text style={styles.subValueText}> {displaySubValue}</Text>
        ) : null}
      </View>
    </TouchableOpacity>
  );
};

export default StatCard;

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: hp(1.8),
    padding: wp(3.5),
    borderWidth: 1,
    borderColor: COLORS.statCardBorder,
    overflow: 'hidden',
    shadowColor: COLORS.shadowBlack,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    minHeight: hp(11.5),
    justifyContent: 'space-between',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(1.5),
  },
  circlePlaceholder: {
    width: wp(8.5),
    height: wp(8.5),
    borderRadius: wp(4.25),
    backgroundColor: COLORS.avatarBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleText: {
    flex: 1,
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.tiny,
    lineHeight: FONTSIZE.tiny * 1.3,
    color: COLORS.statTitleText,
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginTop: hp(1.2),
  },
  valueText: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.l2,
    color: COLORS.darkText,
    letterSpacing: -0.3,
  },
  subValueText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.tiny,
    color: COLORS.textSecondary,
    marginLeft: wp(1),
  },
});
