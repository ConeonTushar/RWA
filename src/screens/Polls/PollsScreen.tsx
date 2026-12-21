import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import SubmitButton from '../../components/elements/SubmitButton';
import { NoticeSearchBar } from '../../components/notices';
import {
  PollCard,
  PollHeader,
  PollItemData,
  PollSegmentedTabs,
  PollStatus,
} from '../../components/polls';
import VectorIcon from '../../components/elements/VectorIcon';
import {
  CREATE_POLL_SCREEN,
  NOTIFICATIONS_SCREEN,
  POLL_RESULTS_SCREEN,
} from '../../navigations/url';
import { SCREENPARAMS } from '../../navigations/types';
import { useAppDispatch, useAppSelector } from '../../stores/hooks';
import {
  selectPollsError,
  selectPollsList,
  selectPollsLoading,
  selectPollsLoadingMore,
  selectPollsPagination,
  selectPollsRefreshing,
} from './Services/PollsSelectors';
import { fetchPolls } from './Services/PollsSlices';
import {
  formatPollAudience,
  formatPollClosesLabel,
  POLL_BAR_PALETTE,
} from './Services/PollsHelpers';

const PollSeparator = () => <View style={styles.separator} />;

const PollsScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<SCREENPARAMS>>();
  const dispatch = useAppDispatch();

  const apiPolls = useAppSelector(selectPollsList);
  const loading = useAppSelector(selectPollsLoading);
  const refreshing = useAppSelector(selectPollsRefreshing);
  const loadingMore = useAppSelector(selectPollsLoadingMore);
  const error = useAppSelector(selectPollsError);
  const pagination = useAppSelector(selectPollsPagination);

  const [activeTab, setActiveTab] = useState<PollStatus>('active');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    dispatch(fetchPolls({ page: 1, limit: 10 }));
  }, [dispatch]);

  const polls = useMemo<PollItemData[]>(() => {
    return apiPolls.map(item => {
      const mappedStatus: PollStatus =
        item.status === 'closed' ? 'closed' : 'active';

      const totalCount = item.totalParticipants ?? item.totalVotes ?? 0;

      return {
        id: String(item.id),
        question: item.question,
        description: item.description ?? undefined,
        audience: formatPollAudience(item.audience),
        participantsCount: totalCount,
        totalVotes: item.totalVotes ?? totalCount,
        closesLabel: formatPollClosesLabel(item.closingDate, mappedStatus),
        status: mappedStatus,
        pollType:
          item.pollType === 'multiple_choice' ? 'multiple' : 'single',
        options: (item.options ?? []).map((opt, idx) => {
          const isStr = typeof opt === 'string';
          return {
            id:
              !isStr && opt?.id != null
                ? String(opt.id)
                : `${item.id}-opt-${idx}`,
            label: isStr
              ? opt
              : String(
                  opt?.optionText ??
                    (opt as any)?.option ??
                    (opt as any)?.label ??
                    '',
                ),
            votes: !isStr ? opt?.votesCount ?? 0 : 0,
            percentage: !isStr ? opt?.percentage ?? 0 : 0,
            barColor: POLL_BAR_PALETTE[idx % POLL_BAR_PALETTE.length],
          };
        }),
      };
    });
  }, [apiPolls]);

  const filteredPolls = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return polls.filter(item => {
      if (item.status !== activeTab) {
        return false;
      }
      if (!query) {
        return true;
      }
      return item.question.toLowerCase().includes(query);
    });
  }, [polls, activeTab, searchQuery]);

  const handleRefresh = () => {
    dispatch(fetchPolls({ page: 1, limit: 10, isRefresh: true }));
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
      fetchPolls({ page: pagination.page + 1, limit: pagination.limit }),
    );
  };

  const handleCreatePoll = () => {
    navigation.navigate(CREATE_POLL_SCREEN, {
      onCreatePoll: () => {
        setActiveTab('active');
        dispatch(fetchPolls({ page: 1, limit: 10, isRefresh: true }));
      },
    });
  };

  const handleViewResults = (poll: PollItemData) => {
    navigation.navigate(POLL_RESULTS_SCREEN, { pollId: poll.id, poll });
  };

  return (
    <View style={styles.screen}>
      <View style={styles.topContainer}>
        <PollHeader
          title="Poll"
          onBackPress={() => navigation.goBack()}
          showSearchButton
          onSearchPress={() => {
            setIsSearchOpen(prev => {
              if (prev) {
                setSearchQuery('');
              }
              return !prev;
            });
          }}
          showNotificationButton
          onNotificationPress={() => navigation.navigate(NOTIFICATIONS_SCREEN)}
        />

        {isSearchOpen && (
          <NoticeSearchBar
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search polls"
            containerStyle={styles.searchSpacing}
          />
        )}

        <PollSegmentedTabs
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          containerStyle={styles.tabsSpacing}
        />
      </View>

      {loading && polls.length === 0 ? (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : (
        <FlatList
          data={filteredPolls}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ItemSeparatorComponent={PollSeparator}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={[COLORS.primary]}
              tintColor={COLORS.primary}
            />
          }
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.4}
          renderItem={({ item }) => (
            <PollCard poll={item} onViewResults={handleViewResults} />
          )}
          ListFooterComponent={
            loadingMore ? (
              <View style={styles.footerLoader}>
                <ActivityIndicator size="small" color={COLORS.primary} />
              </View>
            ) : undefined
          }
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <VectorIcon
                type="MaterialCommunityIcons"
                name="poll"
                size={wp(9)}
                color={COLORS.mutedText}
              />
              <Text style={styles.emptyTitle}>
                {error ? 'Unable to load polls' : 'No polls found'}
              </Text>
              <Text style={styles.emptySubtitle}>
                {error
                  ? error
                  : 'Tap + Create Poll below to start a new society poll.'}
              </Text>
              {error ? (
                <SubmitButton
                  title="Retry"
                  variant="outline"
                  onPress={handleRefresh}
                  containerStyle={styles.retryBtnContainer}
                  buttonStyle={styles.retryBtn}
                />
              ) : null}
            </View>
          }
        />
      )}

      <View style={styles.footerContainer}>
        <SubmitButton
          title="+ Create Poll"
          variant="outline"
          onPress={handleCreatePoll}
        />
      </View>
    </View>
  );
};

export default PollsScreen;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  topContainer: {
    paddingHorizontal: wp(5),
    paddingTop: hp(0.8),
    backgroundColor: COLORS.white,
  },
  searchSpacing: {
    marginTop: hp(1),
  },
  tabsSpacing: {
    marginTop: hp(1.2),
    marginBottom: hp(1.5),
  },
  loaderContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listContent: {
    flexGrow: 1,
    paddingHorizontal: wp(5),
    paddingTop: hp(0.5),
    paddingBottom: hp(2),
  },
  separator: {
    height: hp(1.8),
  },
  footerLoader: {
    paddingVertical: hp(2),
    alignItems: 'center',
  },
  footerContainer: {
    paddingHorizontal: wp(5),
    paddingTop: hp(1.5),
    paddingBottom: hp(3),
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.cardBorder,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: hp(8),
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
  retryBtnContainer: {
    marginTop: hp(2),
    width: wp(36),
  },
  retryBtn: {
    height: hp(4.8),
  },
});
