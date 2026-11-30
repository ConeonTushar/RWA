import React, { useMemo, useState } from 'react';
import {
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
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
import { INSIDE_NOW_SCREEN } from '../../navigations/url';
import { SCREENPARAMS } from '../../navigations/types';

const LOG_TABS: Array<{ id: VisitorLogTab; label: string }> = [
  { id: 'inside', label: 'Inside' },
  { id: 'expected', label: 'Expected' },
  { id: 'waiting', label: 'Waiting' },
];

const INITIAL_VISITORS: VisitorItemData[] = [
  {
    id: 'vis-1',
    name: 'Rahul Sharma',
    flat: 'B-402',
    visitorType: 'Guest',
    guardName: 'Amit Kumar',
    entryTime: '10:15 AM',
    exitTime: '11:18 AM',
    timeInside: '1h 20m',
    status: 'Exited',
    logTab: 'inside',
  },
  {
    id: 'vis-2',
    name: 'Rahul Sharma',
    flat: 'B-402',
    visitorType: 'Guest',
    guardName: 'Amit Kumar',
    entryTime: '10:15 AM',
    exitTime: '11:18 AM',
    timeInside: '1h 20m',
    status: 'Exited',
    logTab: 'inside',
  },
  {
    id: 'vis-3',
    name: 'Swiggy Delivery',
    flat: 'A-104',
    visitorType: 'Delivery',
    guardName: 'Suresh Singh',
    entryTime: '11:30 AM',
    status: 'Expected',
    logTab: 'expected',
  },
  {
    id: 'vis-4',
    name: 'Vikram Patel',
    flat: 'C-301',
    visitorType: 'Guest',
    guardName: 'Amit Kumar',
    entryTime: '11:45 AM',
    status: 'Waiting',
    logTab: 'waiting',
  },
];

const VisitorLogScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<SCREENPARAMS>>();

  const [activeTab, setActiveTab] = useState<VisitorLogTab>('inside');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedVisitor, setSelectedVisitor] =
    useState<VisitorItemData | null>(null);

  const filteredVisitors = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return INITIAL_VISITORS.filter(item => {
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
  }, [activeTab, searchQuery]);

  return (
    <View style={styles.screen}>
      <View style={styles.topContainer}>
        <NoticeHeader
          title="Visitor Log"
          onBackPress={() => navigation.goBack()}
          showAddButton
          onAddPress={() => navigation.navigate(INSIDE_NOW_SCREEN)}
        />

        <NoticeSearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search visitors"
          onFilterPress={() => navigation.navigate(INSIDE_NOW_SCREEN)}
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
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>VISITOR ENTRIES</Text>
          <Text style={styles.countText}>{filteredVisitors.length}</Text>
        </View>
      </View>

      <FlatList
        data={filteredVisitors}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <VisitorEntryCard
            visitor={item}
            onPress={vis => setSelectedVisitor(vis)}
          />
        )}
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

      <VisitorDetailModal
        visible={!!selectedVisitor}
        visitor={selectedVisitor}
        onClose={() => setSelectedVisitor(null)}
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
    paddingTop: hp(0.8),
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
