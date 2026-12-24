import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Platform,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import {
  ComplaintCard,
  ComplaintFilterTabItem,
  ComplaintFilterTabs,
  ComplaintItemData,
  ComplaintStatsSummary,
  ComplaintsHeader,
} from '../../components/complaints';
import VectorIcon from '../../components/elements/VectorIcon';
import {
  COMPLAINT_DETAIL_SCREEN,
  COMPLAINT_SUMMARY_SCREEN,
  NOTIFICATIONS_SCREEN,
} from '../../navigations/url';
import { useAppDispatch, useAppSelector } from '../../stores/hooks';
import { fetchComplaints } from './Services/ComplaintsSlices';
import {
  selectComplaintsError,
  selectComplaintsList,
  selectComplaintsLoading,
  selectComplaintsLoadingMore,
  selectComplaintsPagination,
  selectComplaintsRefreshing,
  selectComplaintsStats,
} from './Services/ComplaintsSelectors';

const FILTER_TABS: ComplaintFilterTabItem[] = [
  { id: 'all', label: 'All' },
  { id: 'open', label: 'Open' },
  { id: 'in_progress', label: 'In Progress' },
  { id: 'resolved', label: 'Closed' },
];

const ComplaintsScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const dispatch = useAppDispatch();

  const complaints = useAppSelector(selectComplaintsList);
  const loading = useAppSelector(selectComplaintsLoading);
  const refreshing = useAppSelector(selectComplaintsRefreshing);
  const loadingMore = useAppSelector(selectComplaintsLoadingMore);
  const error = useAppSelector(selectComplaintsError);
  const pagination = useAppSelector(selectComplaintsPagination);
  const apiStats = useAppSelector(selectComplaintsStats);

  const [activeTab, setActiveTab] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isSearchVisible, setIsSearchVisible] = useState<boolean>(false);

  useEffect(() => {
    dispatch(fetchComplaints({ page: 1, limit: 10 }));
  }, [dispatch]);

  const handleRefresh = useCallback(() => {
    dispatch(fetchComplaints({ page: 1, limit: 10, isRefresh: true }));
  }, [dispatch]);

  const handleLoadMore = useCallback(() => {
    if (loadingMore || loading || refreshing || !pagination.hasNextPage) {
      return;
    }
    dispatch(
      fetchComplaints({
        page: pagination.page + 1,
        limit: pagination.limit || 10,
      }),
    );
  }, [
    dispatch,
    loading,
    loadingMore,
    refreshing,
    pagination.hasNextPage,
    pagination.limit,
    pagination.page,
  ]);

  const handleScroll = useCallback(
    ({ nativeEvent }: NativeSyntheticEvent<NativeScrollEvent>) => {
      const { layoutMeasurement, contentOffset, contentSize } = nativeEvent;
      const paddingToBottom = 120;
      if (
        layoutMeasurement.height + contentOffset.y >=
        contentSize.height - paddingToBottom
      ) {
        handleLoadMore();
      }
    },
    [handleLoadMore],
  );

  const statsCounts = useMemo(() => {
    if (apiStats) {
      return apiStats;
    }
    return complaints.reduce(
      (acc, item) => {
        if (item.statusVariant === 'open') acc.openCount += 1;
        if (item.statusVariant === 'in_progress') acc.inProgressCount += 1;
        if (item.statusVariant === 'overdue' || item.overdueLabel) {
          acc.overdueCount += 1;
        }
        return acc;
      },
      { openCount: 0, inProgressCount: 0, overdueCount: 0 },
    );
  }, [apiStats, complaints]);

  const filteredComplaints = useMemo(() => {
    return complaints.filter(item => {
      const matchesTab =
        activeTab === 'all' || item.statusVariant === activeTab;
      if (!matchesTab) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        item.title.toLowerCase().includes(q) ||
        item.ticketId.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q) ||
        item.flat.toLowerCase().includes(q) ||
        item.assignedTo.toLowerCase().includes(q)
      );
    });
  }, [activeTab, complaints, searchQuery]);

  const totalCount =
    activeTab === 'all' && !searchQuery.trim() && pagination.total > 0
      ? pagination.total
      : filteredComplaints.length;

  const handleAnalyticsPress = () => {
    navigation.navigate(COMPLAINT_SUMMARY_SCREEN);
  };

  const handleNotificationPress = () => {
    navigation.navigate(NOTIFICATIONS_SCREEN);
  };

  const handleComplaintPress = (item: ComplaintItemData) => {
    navigation.navigate(COMPLAINT_DETAIL_SCREEN, { item });
  };

  return (
    <View style={styles.screen}>
      <StatusBar
        barStyle="dark-content"
        {...(Platform.OS === 'android'
          ? { backgroundColor: COLORS.white }
          : {})}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={COLORS.primary}
          />
        }
      >
        {/* Top Header */}
        <ComplaintsHeader
          onAnalyticsPress={handleAnalyticsPress}
          onSearchPress={() => {
            setIsSearchVisible(prev => !prev);
            if (isSearchVisible) setSearchQuery('');
          }}
          onNotificationPress={handleNotificationPress}
        />

        {/* Expandable Search Input */}
        {isSearchVisible && (
          <View style={styles.searchBarContainer}>
            <VectorIcon
              type="Feather"
              name="search"
              size={wp(4.4)}
              color={COLORS.textSecondary}
            />
            <TextInput
              style={styles.searchInput}
              placeholder="Search by ticket, issue, tower or flat..."
              placeholderTextColor={COLORS.placeholder}
              value={searchQuery}
              onChangeText={setSearchQuery}
              autoFocus
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => setSearchQuery('')}
              >
                <VectorIcon
                  type="Feather"
                  name="x"
                  size={wp(4.4)}
                  color={COLORS.textSecondary}
                />
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* Stats Summary Cards */}
        <ComplaintStatsSummary
          openCount={statsCounts.openCount}
          inProgressCount={statsCounts.inProgressCount}
          overdueCount={statsCounts.overdueCount}
          containerStyle={styles.statsContainer}
        />

        {/* Filter Chips */}
        <ComplaintFilterTabs
          tabs={FILTER_TABS}
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          containerStyle={styles.filterTabsContainer}
        />

        {/* Section Header */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionHeader}>ALL COMPLAINTS</Text>
          <Text style={styles.countText}>({totalCount})</Text>
        </View>

        {/* Complaint Cards List */}
        <View style={styles.listContainer}>
          {loading && complaints.length === 0 ? (
            <View style={styles.emptyState}>
              <ActivityIndicator size="small" color={COLORS.primary} />
              <Text style={[styles.emptySubtitle, styles.loadingText]}>
                Loading complaints...
              </Text>
            </View>
          ) : error && complaints.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyTitle}>Unable to load complaints</Text>
              <Text style={styles.emptySubtitle}>{error}</Text>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() =>
                  dispatch(fetchComplaints({ page: 1, limit: 10 }))
                }
                style={styles.retryButton}
              >
                <Text style={styles.retryButtonText}>Retry</Text>
              </TouchableOpacity>
            </View>
          ) : filteredComplaints.length > 0 ? (
            <>
              {filteredComplaints.map(item => (
                <ComplaintCard
                  key={item.id}
                  item={item}
                  onPress={handleComplaintPress}
                />
              ))}
              {loadingMore && (
                <View style={styles.footerLoader}>
                  <ActivityIndicator size="small" color={COLORS.primary} />
                </View>
              )}
            </>
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyTitle}>No complaints found</Text>
              <Text style={styles.emptySubtitle}>
                Try switching the filter tab or adjusting your search query.
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
};

export default ComplaintsScreen;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  scrollContent: {
    paddingHorizontal: wp(5),
    paddingTop: Platform.OS === 'ios' ? hp(1) : hp(2.5),
    paddingBottom: hp(13),
  },
  searchBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.lightGrey,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    borderRadius: wp(3),
    paddingHorizontal: wp(3.5),
    height: hp(5.2),
    marginTop: hp(1),
  },
  searchInput: {
    flex: 1,
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
    marginLeft: wp(2.5),
    paddingVertical: 0,
  },
  statsContainer: {
    marginTop: hp(1.8),
  },
  filterTabsContainer: {
    marginTop: hp(2.4),
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: hp(2),
    marginBottom: hp(1.4),
  },
  sectionHeader: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.darkText,
    letterSpacing: 0.4,
  },
  countText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
  },
  listContainer: {
    gap: hp(1.6),
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: hp(6),
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    borderRadius: wp(4),
    backgroundColor: COLORS.lightGrey,
  },
  emptyTitle: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
  },
  emptySubtitle: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
    marginTop: hp(0.5),
    textAlign: 'center',
    paddingHorizontal: wp(8),
  },
  loadingText: {
    marginTop: hp(1.2),
  },
  retryButton: {
    marginTop: hp(1.6),
    paddingHorizontal: wp(5),
    paddingVertical: hp(1),
    borderRadius: wp(2.5),
    backgroundColor: COLORS.primary,
  },
  retryButtonText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.white,
  },
  footerLoader: {
    paddingVertical: hp(1.6),
    alignItems: 'center',
    justifyContent: 'center',
  },
});
