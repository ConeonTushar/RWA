import React, { useMemo, useState } from 'react';
import {Alert, FlatList, StyleSheet, Text, View, Platform } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import { NoticeHeader, NoticeSearchBar } from '../../components/notices';
import { ModerationSummaryCard } from '../../components/moderation';
import {
  BlocklistEntryCard,
  BlocklistEntryData,
} from '../../components/blocklist';
import VectorIcon from '../../components/elements/VectorIcon';
import { ADD_TO_BLOCKLIST_SCREEN } from '../../navigations/url';
import { SCREENPARAMS } from '../../navigations/types';

const INITIAL_ENTRIES: BlocklistEntryData[] = [
  {
    id: 'blk-1',
    name: 'Rahul Mehta',
    mobile: '+91 98XXX 12345',
    reason: 'Repeated unauthorised entry',
    addedBy: 'Flat B-402',
  },
  {
    id: 'blk-2',
    name: 'Rahul Mehta',
    mobile: '+91 98XXX 12345',
    reason: 'Repeated unauthorised entry',
    addedBy: 'Flat B-402',
  },
];

const BlocklistScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<SCREENPARAMS>>();

  const [entries, setEntries] = useState<BlocklistEntryData[]>(INITIAL_ENTRIES);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredEntries = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) {
      return entries;
    }
    return entries.filter(
      item =>
        item.name.toLowerCase().includes(query) ||
        item.mobile.toLowerCase().includes(query) ||
        item.reason.toLowerCase().includes(query),
    );
  }, [entries, searchQuery]);

  const handleAddEntry = () => {
    navigation.navigate(ADD_TO_BLOCKLIST_SCREEN, {
      onAddEntry: (newEntry: BlocklistEntryData) => {
        setEntries(prev => [newEntry, ...prev]);
      },
    });
  };

  const handleRemoveEntry = (entry: BlocklistEntryData) => {
    Alert.alert('Remove from blocklist', `Remove ${entry.name}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: () => {
          setEntries(prev => prev.filter(item => item.id !== entry.id));
        },
      },
    ]);
  };

  return (
    <View style={styles.screen}>
      <View style={styles.topContainer}>
        <NoticeHeader
          title="Society Blocklist"
          onBackPress={() => navigation.goBack()}
          showAddButton
          onAddPress={handleAddEntry}
        />

        <ModerationSummaryCard
          label="Total entries"
          count={entries.length}
          containerStyle={styles.summarySpacing}
        />

        {isSearchOpen ? (
          <NoticeSearchBar
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search blocklist"
            containerStyle={styles.searchSpacing}
          />
        ) : null}

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>BLOCKLIST ENTRIES</Text>
          <Text
            onPress={() => setIsSearchOpen(prev => !prev)}
            style={styles.countText}
          >
            {filteredEntries.length}
          </Text>
        </View>
      </View>

      <FlatList
        data={filteredEntries}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <BlocklistEntryCard entry={item} onRemove={handleRemoveEntry} />
        )}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <VectorIcon
              type="MaterialCommunityIcons"
              name="account-cancel-outline"
              size={wp(9)}
              color={COLORS.mutedText}
            />
            <Text style={styles.emptyTitle}>No blocklist entries</Text>
            <Text style={styles.emptySubtitle}>
              Tap + to add a person to the society blocklist.
            </Text>
          </View>
        }
      />
    </View>
  );
};

export default BlocklistScreen;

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
  searchSpacing: {
    marginTop: hp(1.4),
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
  },
});
