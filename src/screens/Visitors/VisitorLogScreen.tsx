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
  VisitorDetailModal,
  VisitorEntryCard,
  VisitorItemData,
  VisitorLogTab,
} from '../../components/visitors';
import VectorIcon from '../../components/elements/VectorIcon';
import { SCREENPARAMS } from '../../navigations/types';
import { useAppDispatch, useAppSelector } from '../../stores/hooks';
import { selectSocietyId } from '../Onboarding/Services/Auth.selector';
import {
  selectVisitorDetail,
  selectVisitorDetailError,
  selectVisitorDetailLoading,
  selectVisitors,
  selectVisitorsError,
  selectVisitorsLoading,
  selectVisitorsPagination,
} from './Services/VisitorsSelectors';
import {
  clearVisitorDetail,
  fetchVisitorDetails,
  fetchVisitors,
} from './Services/VisitorsSlices';
import { mapApiVisitorToItem } from './Services/visitorHelpers';

const LOG_TABS: Array<{ id: VisitorLogTab; label: string }> = [
  { id: 'inside', label: 'Inside' },
  { id: 'expected', label: 'Expected' },
  { id: 'waiting', label: 'Waiting' },
];

const PAGE_LIMIT = 10;

const VisitorLogScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<SCREENPARAMS>>();
  const dispatch = useAppDispatch();

  const societyId = useAppSelector(selectSocietyId);
  const apiVisitors = useAppSelector(selectVisitors);
  const pagination = useAppSelector(selectVisitorsPagination);
  const visitorsLoading = useAppSelector(selectVisitorsLoading);
  const visitorsError = useAppSelector(selectVisitorsError);
  const apiVisitorDetail = useAppSelector(selectVisitorDetail);
  const detailLoading = useAppSelector(selectVisitorDetailLoading);
  const detailError = useAppSelector(selectVisitorDetailError);

  const [activeTab, setActiveTab] = useState<VisitorLogTab>('inside');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedVisitor, setSelectedVisitor] =
    useState<VisitorItemData | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadVisitors = useCallback(
    (status: VisitorLogTab, page = 1) => {
      return dispatch(
        fetchVisitors({ societyId, status, page, limit: PAGE_LIMIT }),
      );
    },
    [dispatch, societyId],
  );

  useFocusEffect(
    useCallback(() => {
      loadVisitors(activeTab, 1);
    }, [loadVisitors, activeTab]),
  );

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await loadVisitors(activeTab, 1);
    } finally {
      setIsRefreshing(false);
    }
  }, [loadVisitors, activeTab]);

  const handleLoadMore = useCallback(() => {
    if (
      visitorsLoading ||
      isRefreshing ||
      !pagination ||
      pagination.page >= pagination.totalPages
    ) {
      return;
    }
    loadVisitors(activeTab, pagination.page + 1);
  }, [visitorsLoading, isRefreshing, pagination, loadVisitors, activeTab]);

  const handleOpenVisitor = useCallback(
    (vis: VisitorItemData) => {
      setSelectedVisitor(vis);
      dispatch(fetchVisitorDetails(vis.visitLogId ?? vis.id));
    },
    [dispatch],
  );

  const handleCloseModal = useCallback(() => {
    setSelectedVisitor(null);
    dispatch(clearVisitorDetail());
  }, [dispatch]);

  const visitors = useMemo(
    () => apiVisitors.map(item => mapApiVisitorToItem(item, activeTab)),
    [apiVisitors, activeTab],
  );

  const filteredVisitors = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return visitors.filter(item => {
      if (item.logTab !== activeTab) {
        return false;
      }
      if (!query) {
        return true;
      }
      return (
        item.name.toLowerCase().includes(query) ||
        item.flat.toLowerCase().includes(query) ||
        item.guardName.toLowerCase().includes(query)
      );
    });
  }, [visitors, activeTab, searchQuery]);

  const totalCount = useMemo(() => {
    if (searchQuery.trim()) {
      return filteredVisitors.length;
    }
    return pagination?.total ?? filteredVisitors.length;
  }, [filteredVisitors.length, pagination?.total, searchQuery]);

  const modalVisitor = useMemo(() => {
    if (!apiVisitorDetail) {
      return null;
    }
    return mapApiVisitorToItem(apiVisitorDetail, activeTab);
  }, [apiVisitorDetail, activeTab]);

  return (
    <View style={styles.screen}>
      <View style={styles.topContainer}>
        <NoticeHeader
          title="Visitor Log"
          onBackPress={() => navigation.goBack()}
        />

        <NoticeSearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search visitors"
          containerStyle={styles.searchSpacing}
        />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabsRow}
        >
          {LOG_TABS.map(tab => {
            const isActive = tab.id === activeTab;
            return (
              <TouchableOpacity
                key={tab.id}
                activeOpacity={0.75}
                onPress={() => setActiveTab(tab.id)}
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
                  {`${tab.label} (${totalCount})`}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>VISITOR ENTRIES</Text>
          {/* <Text style={styles.countText}>{totalCount}</Text> */}
        </View>
      </View>

      {visitorsLoading && visitors.length === 0 ? (
        <View style={styles.centerState}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : visitorsError && visitors.length === 0 ? (
        <View style={styles.emptyState}>
          <VectorIcon
            type="MaterialCommunityIcons"
            name="alert-circle-outline"
            size={wp(9)}
            color={COLORS.red}
          />
          <Text style={styles.emptyTitle}>Unable to load visitors</Text>
          <Text style={styles.emptySubtitle}>{visitorsError}</Text>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => loadVisitors(activeTab, 1)}
            style={styles.retryButton}
          >
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={filteredVisitors}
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
            <VisitorEntryCard visitor={item} onPress={handleOpenVisitor} />
          )}
          ListFooterComponent={
            visitorsLoading && visitors.length > 0 && !isRefreshing ? (
              <View style={styles.footerLoader}>
                <ActivityIndicator size="small" color={COLORS.primary} />
              </View>
            ) : undefined
          }
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <VectorIcon
                type="MaterialCommunityIcons"
                name="account-check-outline"
                size={wp(9)}
                color={COLORS.mutedText}
              />
              <Text style={styles.emptyTitle}>No visitor entries</Text>
              <Text style={styles.emptySubtitle}>
                No visitors match the selected filter.
              </Text>
            </View>
          }
        />
      )}

      <VisitorDetailModal
        visible={!!selectedVisitor}
        visitor={modalVisitor}
        loading={detailLoading}
        error={detailError}
        onRetry={() => {
          if (selectedVisitor) {
            dispatch(
              fetchVisitorDetails(
                selectedVisitor.visitLogId ?? selectedVisitor.id,
              ),
            );
          }
        }}
        onClose={handleCloseModal}
      />
    </View>
  );
};

export default VisitorLogScreen;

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
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.darkText,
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
    paddingVertical: hp(10),
    paddingHorizontal: wp(6),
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
    marginTop: hp(1.8),
    paddingHorizontal: wp(5),
    paddingVertical: hp(0.9),
    borderRadius: wp(5),
    backgroundColor: COLORS.primary,
  },
  retryText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.white,
  },
});
