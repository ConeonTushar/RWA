import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import moment from 'moment';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import {
  NoticeCard,
  NoticeCategory,
  NoticeDetailModal,
  NoticeDetailModalData,
  NoticeHeader,
  NoticeItemData,
  NoticeSearchBar,
  NoticeStatus,
} from '../../components/notices';
import VectorIcon from '../../components/elements/VectorIcon';
import SubmitButton from '../../components/elements/SubmitButton';
import { CREATE_NOTICE_SCREEN } from '../../navigations/url';
import { SCREENPARAMS } from '../../navigations/types';
import { useAppDispatch, useAppSelector } from '../../stores/hooks';
import {
  selectNoticeAudienceOptions,
  selectNoticeCategories,
  selectNoticeDetailError,
  selectNoticeDetailLoading,
  selectNoticesCounts,
  selectNoticesList,
  selectNoticesLoading,
  selectNoticesLoadingMore,
  selectNoticesPagination,
  selectNoticesRefreshing,
  selectNoticeSubmitLoading,
  selectSelectedNotice,
} from './Services/NoticesSelectors';
import {
  clearSelectedNotice,
  deleteNotice,
  fetchNoticeById,
  fetchNoticeMenuData,
  fetchNotices,
} from './Services/NoticesSlices';

const mapApiStatusToTab = (status: string): NoticeStatus => {
  switch (status) {
    case 'scheduled':
      return 'scheduled';
    case 'draft':
    case 'drafts':
      return 'drafts';
    case 'waiting_approval':
    case 'waitingForApproval':
      return 'waiting_approval';
    case 'published':
    default:
      return 'published';
  }
};

const NoticesScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<SCREENPARAMS>>();
  const dispatch = useAppDispatch();

  const apiNotices = useAppSelector(selectNoticesList);
  const categories = useAppSelector(selectNoticeCategories);
  const audienceOptions = useAppSelector(selectNoticeAudienceOptions);
  const pagination = useAppSelector(selectNoticesPagination);
  const counts = useAppSelector(selectNoticesCounts);
  const loading = useAppSelector(selectNoticesLoading);
  const refreshing = useAppSelector(selectNoticesRefreshing);
  const loadingMore = useAppSelector(selectNoticesLoadingMore);
  const detailLoading = useAppSelector(selectNoticeDetailLoading);
  const detailError = useAppSelector(selectNoticeDetailError);
  const selectedNotice = useAppSelector(selectSelectedNotice);
  const submitLoading = useAppSelector(selectNoticeSubmitLoading);

  const [searchQuery, setSearchQuery] = useState('');
  const [showCategoryFilter, setShowCategoryFilter] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<
    'All' | NoticeCategory
  >('All');
  const [isDetailModalVisible, setIsDetailModalVisible] = useState(false);

  useEffect(() => {
    dispatch(fetchNotices({ page: 1, limit: 10 }));
    dispatch(fetchNoticeMenuData());
  }, [dispatch]);

  const categoryFilters = useMemo<Array<'All' | NoticeCategory>>(
    () => ['All', ...categories.map(item => item.name)],
    [categories],
  );

  const notices = useMemo<NoticeItemData[]>(() => {
    const audienceLabelMap = new Map(
      audienceOptions.map(opt => [opt.value, opt.name]),
    );

    return apiNotices.map(item => {
      const mappedStatus = mapApiStatusToTab(item.status);
      const audienceLabels = (item.audience ?? []).map(
        val => audienceLabelMap.get(val) ?? val.replace(/_/g, ' '),
      );

      let dateLabel = '';
      if (mappedStatus === 'scheduled' && item.scheduledAt) {
        dateLabel = moment(item.scheduledAt).format('DD MMM YYYY · hh:mm A');
      } else if (mappedStatus === 'drafts') {
        dateLabel = `Saved ${moment(item.createdAt).format('DD MMM YYYY')}`;
      } else if (mappedStatus === 'waiting_approval') {
        dateLabel = `Submitted ${moment(item.createdAt).format('DD MMM YYYY')}`;
      } else {
        dateLabel = moment(item.publishedAt || item.createdAt).format(
          'DD MMM YYYY',
        );
      }

      return {
        id: String(item.id),
        title: item.title,
        message: item.message,
        category: item.categoryName,
        audience: audienceLabels.join(', '),
        dateLabel,
        readsCount: 0,
        status: mappedStatus,
        attachments: (item.attachments ?? []).map((url, idx) => ({
          id: `${item.id}-att-${idx}`,
          name: url.split('/').pop() || `Attachment_${idx + 1}`,
          sizeLabel: '',
          uri: url,
        })),
      };
    });
  }, [apiNotices, audienceOptions]);

  const filteredNotices = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return notices.filter(item => {
      if (selectedCategory !== 'All' && item.category !== selectedCategory) {
        return false;
      }
      if (!query) {
        return true;
      }
      return (
        item.title.toLowerCase().includes(query) ||
        item.audience.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query)
      );
    });
  }, [notices, selectedCategory, searchQuery]);

  const totalCount =
    counts && !searchQuery.trim() && selectedCategory === 'All'
      ? counts.all
      : filteredNotices.length;

  const handleRefresh = () => {
    dispatch(fetchNotices({ page: 1, limit: 10, isRefresh: true }));
  };

  const handleLoadMore = () => {
    if (
      loading ||
      refreshing ||
      loadingMore ||
      !pagination ||
      pagination.page >= pagination.totalPages
    ) {
      return;
    }
    dispatch(
      fetchNotices({ page: pagination.page + 1, limit: pagination.limit }),
    );
  };

  const handleOpenCreateNotice = () => {
    navigation.navigate(CREATE_NOTICE_SCREEN, {
      onCreateNotice: () => {
        dispatch(fetchNotices({ page: 1, limit: 10, isRefresh: true }));
      },
    });
  };

  const handleNoticePress = (item: NoticeItemData) => {
    setIsDetailModalVisible(true);
    dispatch(fetchNoticeById(item.id));
  };

  const handleCloseDetailModal = () => {
    setIsDetailModalVisible(false);
    dispatch(clearSelectedNotice());
  };

  const handleEditNotice = (notice: NoticeDetailModalData) => {
    setIsDetailModalVisible(false);
    dispatch(clearSelectedNotice());
    navigation.navigate(CREATE_NOTICE_SCREEN, {
      notice,
      onUpdateNotice: () => {
        dispatch(fetchNotices({ page: 1, limit: 10, isRefresh: true }));
      },
    });
  };

  const handleDeleteNotice = (notice: NoticeDetailModalData) => {
    Alert.alert(
      'Delete Notice',
      `Are you sure you want to delete "${notice.title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const result = await dispatch(deleteNotice(notice.id)).unwrap();
              setIsDetailModalVisible(false);
              dispatch(clearSelectedNotice());
              dispatch(fetchNotices({ page: 1, limit: 10, isRefresh: true }));
              Alert.alert(
                'Notice deleted',
                result?.response?.message || 'Notice deleted successfully.',
              );
            } catch (error: any) {
              Alert.alert(
                'Delete failed',
                typeof error === 'string'
                  ? error
                  : error?.message || 'Unable to delete notice.',
              );
            }
          },
        },
      ],
    );
  };

  return (
    <View style={styles.screen}>
      <View style={styles.topContainer}>
        <NoticeHeader title="Notices" onBackPress={() => navigation.goBack()} />

        <NoticeSearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          onFilterPress={() => setShowCategoryFilter(prev => !prev)}
          isFilterActive={showCategoryFilter || selectedCategory !== 'All'}
          containerStyle={styles.searchSpacing}
        />

        {showCategoryFilter && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryFilterRow}
          >
            {categoryFilters.map(cat => {
              const active = selectedCategory === cat;
              return (
                <TouchableOpacity
                  key={cat}
                  activeOpacity={0.75}
                  onPress={() => setSelectedCategory(cat)}
                  style={[styles.catChip, active && styles.catChipActive]}
                >
                  <Text
                    style={[
                      styles.catChipText,
                      active && styles.catChipTextActive,
                    ]}
                  >
                    {cat}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        )}

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>NOTICES</Text>
          <Text style={styles.countText}>
            {totalCount} {totalCount === 1 ? 'Notice' : 'Notices'}
          </Text>
        </View>
      </View>

      {loading && apiNotices.length === 0 ? (
        <View style={styles.loaderState}>
          <ActivityIndicator size="small" color={COLORS.darkBtn} />
        </View>
      ) : (
        <FlatList
          data={filteredNotices}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor={COLORS.darkBtn}
            />
          }
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.4}
          renderItem={({ item }) => (
            <NoticeCard item={item} onPress={handleNoticePress} />
          )}
          ListFooterComponent={
            loadingMore ? (
              <View style={styles.footerLoader}>
                <ActivityIndicator size="small" color={COLORS.darkBtn} />
              </View>
            ) : undefined
          }
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <VectorIcon
                type="MaterialCommunityIcons"
                name="bullhorn-outline"
                size={wp(9)}
                color={COLORS.mutedText}
              />
              <Text style={styles.emptyTitle}>No notices found</Text>
              <Text style={styles.emptySubtitle}>
                Try adjusting your search or tap + to create a new notice.
              </Text>
            </View>
          }
        />
      )}

      <View style={styles.bottomFooter}>
        <SubmitButton
          title="Create Notice"
          onPress={handleOpenCreateNotice}
          containerStyle={styles.createBtnContainer}
        />
      </View>

      <NoticeDetailModal
        visible={isDetailModalVisible}
        loading={detailLoading}
        deleting={submitLoading}
        error={detailError}
        notice={selectedNotice}
        audienceOptions={audienceOptions}
        onClose={handleCloseDetailModal}
        onEdit={handleEditNotice}
        onDelete={handleDeleteNotice}
      />
    </View>
  );
};

export default NoticesScreen;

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
  categoryFilterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: hp(1.2),
    gap: wp(2),
  },
  catChip: {
    paddingHorizontal: wp(3.2),
    paddingVertical: hp(0.55),
    borderRadius: wp(4),
    backgroundColor: COLORS.lightGrey,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  catChipActive: {
    backgroundColor: COLORS.darkBtn,
    borderColor: COLORS.darkBtn,
  },
  catChipText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.textSecondary,
  },
  catChipTextActive: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    color: COLORS.white,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: hp(2.2),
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
  loaderState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerLoader: {
    paddingVertical: hp(2),
    alignItems: 'center',
  },
  listContent: {
    flexGrow: 1,
    paddingHorizontal: wp(5),
    paddingBottom: hp(4),
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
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
    paddingHorizontal: wp(6),
  },
  bottomFooter: {
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.cardBorder,
    paddingHorizontal: wp(5),
    paddingTop: hp(1.4),
    paddingBottom: Platform.OS === 'ios' ? hp(3) : hp(2),
  },
  createBtnContainer: {
    paddingTop: 0,
  },
});
