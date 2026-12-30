import React from 'react';
import { StyleSheet, View, StyleProp, ViewStyle } from 'react-native';
import { formatMoneyValue, hp, wp } from '../../utils/helper';
import StatCard from './StatCard';

export interface StatData {
  id: string;
  title: string;
  value: string | number;
  subValue?: string;
  iconName?: string;
  iconColor?: string;
  textColor?: string;
  backgroundColor?: string;
  onPress?: () => void;
}

export interface StatsGridProps {
  pendingApprovals?: string | number;
  openComplaints?: string | number;
  duesCollected?: string | number;
  duesTotal?: string | number;
  visitorsToday?: string | number;
  onPressPendingApprovals?: () => void;
  onPressOpenComplaints?: () => void;
  onPressDues?: () => void;
  onPressVisitors?: () => void;
  containerStyle?: StyleProp<ViewStyle>;
}

const StatsGrid: React.FC<StatsGridProps> = ({
  pendingApprovals = '0',
  openComplaints = '0',
  duesCollected = 0,
  duesTotal,
  visitorsToday = '0',
  onPressPendingApprovals,
  onPressOpenComplaints,
  onPressDues,
  onPressVisitors,
  containerStyle,
}) => {
  return (
    <View style={[styles.gridContainer, containerStyle]}>
      {/* Row 1 */}
      <View style={styles.row}>
        <StatCard
          title="Pending approvals"
          value={pendingApprovals}
          iconName="account-clock-outline"
          onPress={onPressPendingApprovals}
        />
        <View style={styles.gap} />
        <StatCard
          title="Open complaints"
          value={openComplaints}
          iconName="alert-circle-outline"
          onPress={onPressOpenComplaints}
        />
      </View>

      {/* Row 2 */}
      <View style={styles.row}>
        <StatCard
          title="Dues collected"
          value={formatMoneyValue(duesCollected)}
          subValue={
            duesTotal !== undefined
              ? formatMoneyValue(duesTotal, '')
              : undefined
          }
          isMoney
          iconName="currency-inr"
          onPress={onPressDues}
        />
        <View style={styles.gap} />
        <StatCard
          title="Visitors today"
          value={visitorsToday}
          iconName="account-group-outline"
          onPress={onPressVisitors}
        />
      </View>
    </View>
  );
};

export default StatsGrid;

const styles = StyleSheet.create({
  gridContainer: {
    width: '100%',
    gap: hp(1.2),
  },
  row: {
    flexDirection: 'row',
    alignItems: 'stretch',
    width: '100%',
  },
  gap: {
    width: wp(2.8),
  },
});
