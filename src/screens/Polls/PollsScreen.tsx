import React, { useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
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

const INITIAL_POLLS: PollItemData[] = [
  {
    id: 'poll-1',
    question: 'Should we organise a weekend flea market in our society?',
    audience: 'Owners',
    participantsCount: 86,
    totalVotes: 70,
    closesLabel: 'Closes 16 Nov',
    status: 'active',
    options: [
      {
        id: 'opt-1',
        label: 'Yes',
        votes: 42,
        percentage: 80,
        barColor: COLORS.badgeGreenText,
      },
      {
        id: 'opt-2',
        label: 'No',
        votes: 28,
        percentage: 61,
        barColor: COLORS.badgeUrgentText,
      },
    ],
  },
  {
    id: 'poll-2',
    question: 'Should visitor parking slots be charged after 4 hours?',
    audience: 'Owners and tenants',
    participantsCount: 112,
    totalVotes: 112,
    closesLabel: 'Closed 05 Nov',
    status: 'closed',
    options: [
      {
        id: 'opt-1',
        label: 'Yes',
        votes: 74,
        percentage: 66,
        barColor: COLORS.badgeGreenText,
      },
      {
        id: 'opt-2',
        label: 'No',
        votes: 38,
        percentage: 34,
        barColor: COLORS.badgeUrgentText,
      },
    ],
  },
];

const PollSeparator = () => <View style={styles.separator} />;

const PollsScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<SCREENPARAMS>>();

  const [polls, setPolls] = useState<PollItemData[]>(INITIAL_POLLS);
  const [activeTab, setActiveTab] = useState<PollStatus>('active');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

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

  const handleCreatePoll = () => {
    navigation.navigate(CREATE_POLL_SCREEN, {
      onCreatePoll: (newPoll: PollItemData) => {
        setPolls(prev => [newPoll, ...prev]);
        setActiveTab('active');
      },
    });
  };

  const handleViewResults = (poll: PollItemData) => {
    navigation.navigate(POLL_RESULTS_SCREEN, { poll });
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

      <FlatList
        data={filteredPolls}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={PollSeparator}
        renderItem={({ item }) => (
          <PollCard poll={item} onViewResults={handleViewResults} />
        )}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <VectorIcon
              type="MaterialCommunityIcons"
              name="poll"
              size={wp(9)}
              color={COLORS.mutedText}
            />
            <Text style={styles.emptyTitle}>No polls found</Text>
            <Text style={styles.emptySubtitle}>
              Tap + Create Poll below to start a new society poll.
            </Text>
          </View>
        }
        ListFooterComponent={
          <SubmitButton
            title="+ Create Poll"
            variant="outline"
            onPress={handleCreatePoll}
            containerStyle={styles.createBtnContainer}
          />
        }
      />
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
  listContent: {
    flexGrow: 1,
    paddingHorizontal: wp(5),
    paddingTop: hp(0.5),
    paddingBottom: hp(4),
  },
  separator: {
    height: hp(1.8),
  },
  createBtnContainer: {
    paddingTop: hp(3),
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
});
