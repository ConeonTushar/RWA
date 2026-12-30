import React, { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Platform,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import { NoticeHeader, NoticeSearchBar } from '../../components/notices';
import {
  IncidentCard,
  IncidentFilter,
  IncidentItemData,
} from '../../components/incidents';
import VectorIcon from '../../components/elements/VectorIcon';
import { INCIDENT_DETAIL_SCREEN } from '../../navigations/url';
import { SCREENPARAMS } from '../../navigations/types';
import { useAppDispatch, useAppSelector } from '../../stores/hooks';
import {
  selectIncidents,
  selectIncidentsError,
  selectIncidentsLoading,
  selectIncidentsPagination,
} from './Services/IncidentsSelectors';
import { fetchIncidents } from './Services/IncidentsSlices';
import { mapApiIncidentToItem } from './Services/incidentHelpers';

const FILTER_TABS: Array<{ id: IncidentFilter; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'open', label: 'Open' },
  { id: 'closed', label: 'Closed' },
];

const PAGE_LIMIT = 10;

const IncidentReportsScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<SCREENPARAMS>>();
  const dispatch = useAppDispatch();

  const apiIncidents = useAppSelector(selectIncidents);
  const pagination = useAppSelector(selectIncidentsPagination);
  const incidentsLoading = useAppSelector(selectIncidentsLoading);
  const incidentsError = useAppSelector(selectIncidentsError);

  const [activeFilter, setActiveFilter] = useState<IncidentFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadIncidents = useCallback(
    (page = 1) => {
      return dispatch(fetchIncidents({ page, limit: PAGE_LIMIT }));
    },
    [dispatch],
  );

  useFocusEffect(
    useCallback(() => {
      loadIncidents(1);
    }, [loadIncidents]),
  );

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await loadIncidents(1);
    } finally {
      setIsRefreshing(false);
    }
  }, [loadIncidents]);

  const handleLoadMore = useCallback(() => {
    if (
      incidentsLoading ||
      isRefreshing ||
      !pagination ||
      pagination.page >= pagination.totalPages
    ) {
      return;
    }
    loadIncidents(pagination.page + 1);
  }, [incidentsLoading, isRefreshing, pagination, loadIncidents]);

  const incidents: IncidentItemData[] = useMemo(
    () => apiIncidents.map(mapApiIncidentToItem),
    [apiIncidents],
  );

  const filteredIncidents = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return incidents.filter(item => {
      if (activeFilter !== 'all' && item.status !== activeFilter) {
        return false;
      }
      if (!query) {
        return true;
      }
      return (
        item.title.toLowerCase().includes(query) ||
        item.guardName.toLowerCase().includes(query) ||
        item.gate.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query)
      );
    });
  }, [incidents, activeFilter, searchQuery]);

  const handleOpenIncident = (incident: IncidentItemData) => {
    navigation.navigate(INCIDENT_DETAIL_SCREEN, {
      incident,
      incidentId: incident.id,
    });
  };

  return (
    <View style={styles.screen}>
      <View style={styles.topContainer}>
        <NoticeHeader
          title="Incident Reports"
          onBackPress={() => navigation.goBack()}
        />

        <NoticeSearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search incidents"
          containerStyle={styles.searchSpacing}
        />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabsRow}
        >
          {FILTER_TABS.map(tab => {
            const isActive = tab.id === activeFilter;
            return (
              <TouchableOpacity
                key={tab.id}
                activeOpacity={0.75}
                onPress={() => setActiveFilter(tab.id)}
                style={[
                  styles.tabChip,
                  isActive ? styles.activeTabChip : styles.inactiveTabChip,
                ]}
              >
                <Text
                  style={[
                    styles.tabText,
                    isActive ? styles.activeTabText : styles.inactiveTabText,
                  ]}
                >
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>REPORTED INCIDENTS</Text>
          <Text style={styles.countText}>{filteredIncidents.length}</Text>
        </View>
      </View>

      {incidentsLoading && incidents.length === 0 ? (
        <View style={styles.centerState}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : incidentsError && incidents.length === 0 ? (
        <View style={styles.emptyState}>
          <VectorIcon
            type="MaterialCommunityIcons"
            name="alert-circle-outline"
            size={wp(9)}
            color={COLORS.red}
          />
          <Text style={styles.emptyTitle}>Unable to load incidents</Text>
          <Text style={styles.emptySubtitle}>{incidentsError}</Text>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => loadIncidents(1)}
            style={styles.retryButton}
          >
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={filteredIncidents}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
              colors={[COLORS.primary]}
              tintColor={COLORS.primary}
            />
          }
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.4}
          renderItem={({ item }) => (
            <IncidentCard incident={item} onPress={handleOpenIncident} />
          )}
          ListFooterComponent={
            incidentsLoading && incidents.length > 0 && !isRefreshing ? (
              <View style={styles.footerLoader}>
                <ActivityIndicator size="small" color={COLORS.primary} />
              </View>
            ) : undefined
          }
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <VectorIcon
                type="MaterialCommunityIcons"
                name="clipboard-alert-outline"
                size={wp(9)}
                color={COLORS.mutedText}
              />
              <Text style={styles.emptyTitle}>No incidents found</Text>
              <Text style={styles.emptySubtitle}>
                No reported incidents match your current filter.
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
};

export default IncidentReportsScreen;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  topContainer: {
    paddingHorizontal: wp(5),
    paddingTop: Platform.OS === 'ios' ? hp(0.8) : 0,
    backgroundColor: COLORS.white,
  },
  searchSpacing: {
    marginTop: hp(1),
  },
  tabsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: hp(0.5),
    marginTop: hp(1.4),
    gap: wp(2.2),
  },
  tabChip: {
    paddingHorizontal: wp(4.5),
    paddingVertical: hp(0.85),
    borderRadius: wp(5),
    borderWidth: 1,
  },
  activeTabChip: {
    backgroundColor: COLORS.approvalChipActiveBg,
    borderColor: 'transparent',
  },
  inactiveTabChip: {
    backgroundColor: COLORS.white,
    borderColor: COLORS.cardBorder,
  },
  tabText: {
    fontSize: FONTSIZE.xsmall,
    fontFamily: FONTS.REGULAR_OUTFIT,
  },
  activeTabText: {
    color: COLORS.approvalChipActiveText,
    fontFamily: FONTS.MEDIUM_OUTFIT,
  },
  inactiveTabText: {
    color: COLORS.textSecondary,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: hp(2),
    marginBottom: hp(0.4),
  },
  sectionTitle: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.minTiny,
    color: COLORS.textSecondary,
    letterSpacing: 0.6,
  },
  countText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
  },
  listContent: {
    flexGrow: 1,
    paddingHorizontal: wp(5),
    paddingBottom: hp(4),
  },
  centerState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerLoader: {
    paddingVertical: hp(2),
    alignItems: 'center',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: wp(6),
    paddingVertical: hp(10),
  },
  emptyTitle: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
    marginTop: hp(1.4),
  },
  emptySubtitle: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
    marginTop: hp(0.5),
    textAlign: 'center',
  },
  retryButton: {
    marginTop: hp(2),
    paddingHorizontal: wp(5),
    paddingVertical: hp(1),
    borderRadius: wp(4),
    backgroundColor: COLORS.primary,
  },
  retryText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.white,
  },
});
