import React from 'react';
import { StyleSheet, View, StyleProp, ViewStyle } from 'react-native';
import { hp, wp } from '../../utils/helper';
import StatCard from '../home/StatCard';
import { MoneyStatItem } from './types';

export interface MoneyStatsGridProps {
  stats: MoneyStatItem[];
  onPressStat?: (item: MoneyStatItem) => void;
  containerStyle?: StyleProp<ViewStyle>;
}

const MoneyStatsGrid: React.FC<MoneyStatsGridProps> = ({
  stats,
  onPressStat,
  containerStyle,
}) => {
  const rows: MoneyStatItem[][] = [];
  for (let i = 0; i < stats.length; i += 2) {
    rows.push(stats.slice(i, i + 2));
  }

  return (
    <View style={[styles.gridContainer, containerStyle]}>
      {rows.map((row, rowIndex) => (
        <View
          key={`row-${rowIndex}`}
          style={[styles.row, rowIndex > 0 && styles.rowSpacing]}
        >
          {row.map((item, colIndex) => (
            <StatCard
              key={item.id}
              title={item.title || item.label || ''}
              value={item.formattedValue ?? item.value ?? 0}
              isMoney={false}
              iconName={item.iconName}
              iconColor={item.iconColor}
              iconBgColor={item.iconBgColor}
              textColor={item.textColor}
              backgroundColor={item.backgroundColor}
              borderColor={item.borderColor}
              gradientColors={item.gradientColors}
              onPress={onPressStat ? () => onPressStat(item) : undefined}
              containerStyle={
                colIndex === 0 ? styles.leftCardSpacing : undefined
              }
            />
          ))}
        </View>
      ))}
    </View>
  );
};

export default MoneyStatsGrid;

const styles = StyleSheet.create({
  gridContainer: {
    width: '100%',
  },
  row: {
    flexDirection: 'row',
    width: '100%',
  },
  rowSpacing: {
    marginTop: hp(1.4),
  },
  leftCardSpacing: {
    marginRight: wp(3),
  },
});
