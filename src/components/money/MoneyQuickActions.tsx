import React from 'react';
import {
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  StyleProp,
  ViewStyle,
} from 'react-native';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import VectorIcon from '../elements/VectorIcon';
import { DashedDivider } from './MoneyCommon';
import { MoneyQuickActionItem } from './types';

export interface MoneyQuickActionsProps {
  title?: string;
  actions: MoneyQuickActionItem[];
  containerStyle?: StyleProp<ViewStyle>;
}

const ACTION_COLOR_PALETTE = [
  { iconColor: '#16794B', iconBgColor: '#E8F8EE', borderColor: '#B9EBD0' },
  { iconColor: '#2457A6', iconBgColor: '#E3EEFF', borderColor: '#C5DBFF' },
  { iconColor: '#9A6700', iconBgColor: '#FFF1CC', borderColor: '#F5D58A' },
  { iconColor: '#7C3AED', iconBgColor: '#F3E8FF', borderColor: '#DDD6FE' },
  { iconColor: '#BE3455', iconBgColor: '#FFE8ED', borderColor: '#F9C2CF' },
  { iconColor: '#0891B2', iconBgColor: '#ECFEFF', borderColor: '#A5F3FC' },
];

const MoneyQuickActions: React.FC<MoneyQuickActionsProps> = ({
  title = 'QUICK ACTIONS',
  actions,
  containerStyle,
}) => {
  return (
    <View style={[styles.container, containerStyle]}>
      <Text style={styles.sectionTitle}>{title}</Text>

      <View style={styles.listContainer}>
        {actions.map((item, index) => {
          const fallbackPalette =
            ACTION_COLOR_PALETTE[index % ACTION_COLOR_PALETTE.length];
          const resolvedBgColor =
            item.iconBgColor || fallbackPalette.iconBgColor;
          const resolvedBorderColor =
            item.borderColor || fallbackPalette.borderColor;
          const resolvedIconColor =
            item.iconColor || fallbackPalette.iconColor;

          return (
            <View key={item.id}>
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={item.onPress}
                style={styles.actionRow}
              >
                <View
                  style={[
                    styles.iconCircle,
                    {
                      backgroundColor: resolvedBgColor,
                      borderColor: resolvedBorderColor,
                    },
                  ]}
                >
                  {item.image ? (
                    <Image
                      source={{ uri: item.image }}
                      style={styles.iconImage}
                      resizeMode="cover"
                    />
                  ) : item.iconName ? (
                    <VectorIcon
                      type="Feather"
                      name={item.iconName}
                      size={wp(5.8)}
                      color={resolvedIconColor}
                    />
                  ) : null}
                </View>

                <View style={styles.textColumn}>
                  <Text style={styles.actionTitle}>{item.title}</Text>
                  <Text style={styles.actionSubtitle}>{item.subtitle}</Text>
                </View>

                <VectorIcon
                  type="Feather"
                  name="chevron-right"
                  size={wp(4.8)}
                  color={COLORS.darkText}
                />
              </TouchableOpacity>

              {index < actions.length - 1 && <DashedDivider />}
            </View>
          );
        })}
      </View>
    </View>
  );
};

export default MoneyQuickActions;

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  sectionTitle: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.darkText,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: hp(1),
  },
  listContainer: {
    width: '100%',
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: hp(1.8),
  },
  iconCircle: {
    width: wp(14),
    height: wp(14),
    borderRadius: wp(7.25),
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: wp(3.5),
    overflow: 'hidden',
  },
  iconImage: {
    width: wp(8.5),
    height: wp(8.5),
  },
  textColumn: {
    flex: 1,
    paddingRight: wp(2),
  },
  actionTitle: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
  },
  actionSubtitle: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.textSecondary,
    marginTop: hp(0.25),
  },
});
