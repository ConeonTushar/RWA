import React, { useMemo, useState } from 'react';
import {FlatList, StyleSheet, Text, View, Platform } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import { EventHeader } from '../../components/events';
import {
  ModerationFilter,
  ModerationFilterTabs,
  ModerationItemCard,
  ModerationItemData,
  ModerationSummaryCard,
} from '../../components/moderation';
import VectorIcon from '../../components/elements/VectorIcon';
import {
  NOTIFICATIONS_SCREEN,
  REVIEW_REPORT_SCREEN,
} from '../../navigations/url';
import { SCREENPARAMS } from '../../navigations/types';

const INITIAL_ITEMS: ModerationItemData[] = [
  {
    id: 'mod-1',
    title: 'Reported community post',
    subtitle: 'Post · Reported by resident',
    residentLabel: 'Resident · A-204',
    flatLabel: 'Flat A-204',
    timestamp: 'Today, 10:30 AM',
    postedAtLabel: 'Posted 20 Nov, 10:30 AM',
    status: 'pending',
  },
  {
    id: 'mod-2',
    title: 'Inappropriate comment',
    subtitle: 'Comment · Reported content',
    residentLabel: 'Resident · B-302',
    flatLabel: 'Flat B-302',
    timestamp: 'Today, 10:30 AM',
    postedAtLabel: 'Posted 20 Nov, 10:30 AM',
    status: 'pending',
  },
  {
    id: 'mod-3',
    title: 'Spam listing in marketplace',
    subtitle: 'Post · Reported by 3 residents',
    residentLabel: 'Resident · C-105',
    flatLabel: 'Flat C-105',
    timestamp: 'Yesterday, 4:15 PM',
    postedAtLabel: 'Posted 19 Nov, 4:15 PM',
    status: 'reviewed',
  },
];

const ModerationQueueScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<SCREENPARAMS>>();

  const [items, setItems] = useState<ModerationItemData[]>(INITIAL_ITEMS);
  const [activeFilter, setActiveFilter] = useState<ModerationFilter>('pending');

  const pendingCount = useMemo(
    () => items.filter(item => item.status === 'pending').length,
    [items],
  );

  const filteredItems = useMemo(() => {
    if (activeFilter === 'all') {
      return items;
    }
    return items.filter(item => item.status === activeFilter);
  }, [items, activeFilter]);

  const handleOpenReport = (item: ModerationItemData) => {
    navigation.navigate(REVIEW_REPORT_SCREEN, {
      item,
      onResolveReport: (reportId: string, notes?: string) => {
        setItems(prev =>
          prev.map(entry =>
            entry.id === reportId
              ? { ...entry, status: 'reviewed', reviewNotes: notes }
              : entry,
          ),
        );
      },
    });
  };

  return (
    <View style={styles.screen}>
      <View style={styles.topContainer}>
        <EventHeader
          title="Moderation Queue"
          subtitle="Green Meadows Society"
          onBackPress={() => navigation.goBack()}
          showNotificationButton
          onNotificationPress={() => navigation.navigate(NOTIFICATIONS_SCREEN)}
        />

        <ModerationSummaryCard
          label="Items awaiting review"
          count={pendingCount}
          containerStyle={styles.summarySpacing}
        />

        <ModerationFilterTabs
          activeFilter={activeFilter}
          onSelectFilter={setActiveFilter}
          containerStyle={styles.tabsSpacing}
        />
      </View>

      <FlatList
        data={filteredItems}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <ModerationItemCard item={item} onPress={handleOpenReport} />
        )}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <VectorIcon
              type="Feather"
              name="check-circle"
              size={wp(9)}
              color={COLORS.greenPrimary}
            />
            <Text style={styles.emptyTitle}>All caught up</Text>
            <Text style={styles.emptySubtitle}>
              No moderation items in this filter.
            </Text>
          </View>
        }
      />
    </View>
  );
};

export default ModerationQueueScreen;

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
  summarySpacing: {
    marginTop: hp(1.2),
  },
  tabsSpacing: {
    marginTop: hp(1.6),
    marginBottom: hp(0.8),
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
  },
});
