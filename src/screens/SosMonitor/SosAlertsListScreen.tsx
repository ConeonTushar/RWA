import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Platform,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import VectorIcon from '../../components/elements/VectorIcon';
import { SCREENPARAMS } from '../../navigations/types';
import { SOS_MONITOR_SCREEN } from '../../navigations/url';
import { useAppDispatch, useAppSelector } from '../../stores/hooks';
import { selectSocietyId } from '../Onboarding/Services/Auth.selector';
import {
  selectSosAlerts,
  selectSosAlertsError,
  selectSosAlertsLoading,
  selectSosAlertsLoadingMore,
  selectSosPagination,
} from './Services/SosSelectors';
import { fetchSosAlerts } from './Services/SosSlices';
import { SosAlertItem, SosAlertStatusFilter } from './Services/SosTypes';
import {
  formatAckStatusLabel,
  formatAlertStatusLabel,
  formatSosDateTime,
  getAckBadgeColors,
  getAlertAckStatus,
  getAlertFlatNumber,
  getAlertResidentName,
  getAlertResidentPhone,
  getAlertStatus,
  getAlertStatusColors,
  getAlertTower,
} from './Services/sosHelpers';

const STATUS_TABS: Array<{ id: SosAlertStatusFilter; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'active', label: 'Active' },
  { id: 'resolved', label: 'Resolved' },
  { id: 'cancelled', label: 'Cancelled' },
];

const PAGE_LIMIT = 20;

const SosAlertsListScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<SCREENPARAMS>>();
  const dispatch = useAppDispatch();

  const societyId = useAppSelector(selectSocietyId);
  const alerts = useAppSelector(selectSosAlerts);
  const loading = useAppSelector(selectSosAlertsLoading);
  const loadingMore = useAppSelector(selectSosAlertsLoadingMore);
  const error = useAppSelector(selectSosAlertsError);
  const pagination = useAppSelector(selectSosPagination);

  const [activeTab, setActiveTab] = useState<SosAlertStatusFilter>('all');

  const loadAlerts = useCallback(
    (page = 1, statusFilter: SosAlertStatusFilter = activeTab) => {
      dispatch(
        fetchSosAlerts({
          society_id: societyId,
          alert_status: statusFilter === 'all' ? undefined : statusFilter,
          page,
          limit: PAGE_LIMIT,
        }),
      );
    },
    [dispatch, societyId, activeTab],
  );

  useFocusEffect(
    useCallback(() => {
      loadAlerts(1, activeTab);
    }, [loadAlerts, activeTab]),
  );

  const handleTabChange = (tab: SosAlertStatusFilter) => {
    if (tab === activeTab) return;
    setActiveTab(tab);
    loadAlerts(1, tab);
  };

  const handleLoadMore = () => {
    if (loading || loadingMore) return;
    if (pagination.page < pagination.totalPages) {
      loadAlerts(pagination.page + 1, activeTab);
    }
  };

  const handleAlertPress = (item: SosAlertItem) => {
    navigation.navigate(SOS_MONITOR_SCREEN, { alertId: item.id });
  };

  const renderAlertCard = ({ item }: { item: SosAlertItem }) => {
    const status = getAlertStatus(item);
    const statusColors = getAlertStatusColors(status);
    const ackStatus = getAlertAckStatus(item);
    const ackColors = getAckBadgeColors(ackStatus);
    const flat = getAlertFlatNumber(item);
    const tower = getAlertTower(item);
    const residentName = getAlertResidentName(item);
    const residentPhone = getAlertResidentPhone(item);
    const createdAt = formatSosDateTime(item.created_at || item.createdAt);

    return (
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() => handleAlertPress(item)}
        style={styles.card}
      >
        <View style={styles.cardTopRow}>
          <View
            style={[styles.statusBadge, { backgroundColor: statusColors.bg }]}
          >
            <View
              style={[styles.statusDot, { backgroundColor: statusColors.text }]}
            />
            <Text
              style={[styles.statusBadgeText, { color: statusColors.text }]}
            >
              {formatAlertStatusLabel(status)}
            </Text>
          </View>
          <Text style={styles.timeText}>{createdAt}</Text>
        </View>

        <Text style={styles.cardTitle}>
          SOS from {flat}
          {tower && tower !== '—' ? ` · ${tower}` : ''}
        </Text>

        <View style={styles.cardMetaRow}>
          <Text style={styles.residentText}>
            {residentName}
            {residentPhone ? ` · ${residentPhone}` : ''}
          </Text>
        </View>

        <View style={styles.cardFooter}>
          <View style={[styles.ackBadge, { backgroundColor: ackColors.bg }]}>
            <Text style={[styles.ackBadgeText, { color: ackColors.text }]}>
              {formatAckStatusLabel(ackStatus)}
            </Text>
          </View>

          <View style={styles.viewDetailsRow}>
            <Text style={styles.viewDetailsText}>View details</Text>
            <VectorIcon
              type="Feather"
              name="chevron-right"
              size={wp(4)}
              color={COLORS.textSecondary}
            />
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar
        barStyle="dark-content"
        {...(Platform.OS === 'android'
          ? { backgroundColor: COLORS.white }
          : {})}
      />

      {/* Top Header */}
      <View style={styles.header}>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => navigation.goBack()}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          style={styles.backButton}
        >
          <VectorIcon
            type="Feather"
            name="chevron-left"
            size={wp(5.5)}
            color={COLORS.darkText}
          />
          <Text style={styles.headerTitle}>SOS Alerts</Text>
        </TouchableOpacity>

      </View>

      {/* Filter Tabs */}
      <View style={styles.tabsWrapper}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabsContainer}
        >
          {STATUS_TABS.map(tab => {
            const isActive = activeTab === tab.id;
            return (
              <TouchableOpacity
                key={tab.id}
                activeOpacity={0.8}
                onPress={() => handleTabChange(tab.id)}
                style={[styles.tabPill, isActive && styles.tabPillActive]}
              >
                <Text
                  style={[
                    styles.tabPillText,
                    isActive && styles.tabPillTextActive,
                  ]}
                >
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Alerts List */}
      {loading && alerts.length === 0 ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={COLORS.sosRed} />
          <Text style={styles.loadingText}>Loading SOS alerts...</Text>
        </View>
      ) : (
        <FlatList
          data={alerts}
          keyExtractor={item => String(item.id)}
          renderItem={renderAlertCard}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={loading}
              onRefresh={() => loadAlerts(1, activeTab)}
              colors={[COLORS.sosRed]}
            />
          }
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.3}
          ListFooterComponent={
            loadingMore ? (
              <View style={styles.footerLoader}>
                <ActivityIndicator size="small" color={COLORS.sosRed} />
              </View>
            ) : undefined
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <VectorIcon
                type="MaterialCommunityIcons"
                name="shield-check-outline"
                size={wp(12)}
                color={COLORS.mutedText}
              />
              <Text style={styles.emptyTitle}>
                {error ? 'Could not load SOS alerts' : 'No SOS alerts found'}
              </Text>
              <Text style={styles.emptySubtitle}>
                {error
                  ? error
                  : `There are no ${
                      activeTab === 'all'
                        ? ''
                        : `${activeTab.replace('_', ' ')} `
                    }SOS alerts right now.`}
              </Text>
              {error && (
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={() => loadAlerts(1, activeTab)}
                  style={styles.retryButton}
                >
                  <Text style={styles.retryButtonText}>Retry</Text>
                </TouchableOpacity>
              )}
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
};

export default SosAlertsListScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: wp(5),
    paddingTop: Platform.OS === 'ios' ? hp(1) : 0,
    paddingBottom: hp(1.2),
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerTitle: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
    marginLeft: wp(1),
  },
  tabsWrapper: {
    paddingVertical: hp(0.8),
  },
  tabsContainer: {
    paddingHorizontal: wp(5),
    gap: wp(2),
  },
  tabPill: {
    paddingHorizontal: wp(3.8),
    paddingVertical: hp(0.8),
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.inputBorder,
    backgroundColor: COLORS.white,
    marginRight: wp(2),
  },
  tabPillActive: {
    backgroundColor: COLORS.darkBtn,
    borderColor: COLORS.darkBtn,
  },
  tabPillText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.minTiny,
    color: COLORS.textSecondary,
  },
  tabPillTextActive: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    color: COLORS.white,
  },
  listContent: {
    paddingHorizontal: wp(5),
    paddingTop: hp(1),
    paddingBottom: hp(4),
    flexGrow: 1,
  },
  card: {
    borderWidth: 1,
    borderColor: COLORS.inputBorder,
    borderRadius: 16,
    padding: wp(4),
    marginBottom: hp(1.5),
    backgroundColor: COLORS.white,
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: hp(1),
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: wp(2.6),
    paddingVertical: hp(0.35),
    borderRadius: 12,
  },
  statusDot: {
    width: wp(1.8),
    height: wp(1.8),
    borderRadius: wp(0.9),
    marginRight: wp(1.5),
  },
  statusBadgeText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.vtiny,
  },
  timeText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
  },
  cardTitle: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
    marginBottom: hp(0.4),
  },
  cardMetaRow: {
    marginBottom: hp(1.2),
  },
  residentText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.minTiny,
    color: COLORS.textSecondary,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: hp(1),
    borderTopWidth: 1,
    borderTopColor: COLORS.statCardBorder,
  },
  ackBadge: {
    paddingHorizontal: wp(2.6),
    paddingVertical: hp(0.35),
    borderRadius: 10,
  },
  ackBadgeText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.vtiny,
  },
  viewDetailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  viewDetailsText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
    marginRight: wp(0.5),
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: wp(8),
  },
  loadingText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.minTiny,
    color: COLORS.textSecondary,
    marginTop: hp(1.2),
  },
  footerLoader: {
    paddingVertical: hp(2),
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: hp(10),
    paddingHorizontal: wp(6),
  },
  emptyTitle: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
    marginTop: hp(1.5),
  },
  emptySubtitle: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.minTiny,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: hp(0.6),
  },
  retryButton: {
    marginTop: hp(2),
    paddingHorizontal: wp(6),
    paddingVertical: hp(1),
    borderRadius: 12,
    backgroundColor: COLORS.darkBtn,
  },
  retryButtonText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.minTiny,
    color: COLORS.white,
  },
});
