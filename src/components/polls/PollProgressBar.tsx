import React from 'react';
import { StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp } from '../../utils/helper';

export interface PollProgressBarProps {
  label: string;
  rightText: string;
  percentage: number;
  barColor: string;
  containerStyle?: StyleProp<ViewStyle>;
}

const PollProgressBar: React.FC<PollProgressBarProps> = ({
  label,
  rightText,
  percentage,
  barColor,
  containerStyle,
}) => {
  const clampedWidth = Math.max(0, Math.min(100, percentage));

  return (
    <View style={[styles.container, containerStyle]}>
      <View style={styles.labelRow}>
        <Text style={styles.optionLabel}>{label}</Text>
        <Text style={styles.rightLabel}>{rightText}</Text>
      </View>
      <View style={styles.track}>
        <View
          style={[
            styles.fill,
            {
              width: `${clampedWidth}%`,
              backgroundColor: barColor,
            },
          ]}
        />
      </View>
    </View>
  );
};

export default PollProgressBar;

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: hp(0.6),
  },
  optionLabel: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.darkText,
  },
  rightLabel: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.charcoalText,
  },
  track: {
    width: '100%',
    height: hp(1.1),
    borderRadius: hp(0.55),
    backgroundColor: COLORS.inputBorder,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: hp(0.55),
  },
});
