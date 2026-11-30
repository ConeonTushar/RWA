import React, { useMemo, useState } from 'react';
import {
  Alert,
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
import {
  NoticeCard,
  NoticeCategory,
  NoticeFilterTabItem,
  NoticeFilterTabs,
  NoticeHeader,
  NoticeItemData,
  NoticeSearchBar,
  NoticeStatus,
} from '../../components/notices';
import VectorIcon from '../../components/elements/VectorIcon';
import { CREATE_NOTICE_SCREEN } from '../../navigations/url';
import { SCREENPARAMS } from '../../navigations/types';

const FILTER_TABS: NoticeFilterTabItem[] = [
  { id: 'published', label: 'Published' },
  { id: 'scheduled', label: 'Scheduled' },
  { id: 'drafts', label: 'Drafts' },
  { id: 'waiting_approval', label: 'Waiting for approval' },
];

const CATEGORY_FILTERS: Array<'All' | NoticeCategory> = [
  'All',
  'General',
  'Maintenance',
  'Event',
  'Meeting',
  'Emergency',
];

const SECTION_TITLES: Record<NoticeStatus, string> = {
  published: 'PUBLISHED NOTICES',
  scheduled: 'SCHEDULED NOTICES',
  drafts: 'DRAFT NOTICES',
  waiting_approval: 'WAITING FOR APPROVAL',
};

const INITIAL_NOTICES: NoticeItemData[] = [
  {
    id: 'notice-1',
    title: 'Water supply cut on Friday',
    message:
      'Overhead tank cleaning is scheduled on Friday from 10:00 AM to 2:00 PM. Please store sufficient water in advance.',
    category: 'Maintenance',
    audience: 'All residents',
    dateLabel: '20 Nov 2026',
    readsCount: 184,
    status: 'published',
  },
  {
    id: 'notice-2',
    title: 'Monthly RWA meeting',
    message:
      'Monthly RWA general body meeting will be held in the Clubhouse Hall at 11:00 AM this Sunday.',
    category: 'Meeting',
    audience: 'Owners',
    dateLabel: '18 Nov 2026',
    readsCount: 96,
    status: 'published',
  },
  {
    id: 'notice-3',
    title: 'Annual Diwali Cultural Night',
    message:
      'Join us at the central lawn for cultural performances, food stalls, and community dinner.',
    category: 'Event',
    audience: 'All residents',
    dateLabel: '01 Dec 2026 · 09:00 AM',
    readsCount: 0,
    status: 'scheduled',
  },
  {
    id: 'notice-4',
    title: 'Basement parking repainting schedule',
    message:
      'Draft notice for tower-wise parking bay repainting next week.',
    category: 'Maintenance',
    audience: 'Specific towers',
    dateLabel: 'Saved 24 Nov 2026',
    readsCount: 0,
    status: 'drafts',
  },
  {
    id: 'notice-5',
    title: 'Updated gate entry protocol for vendors',
    message:
      'All delivery and maintenance vendors must check in via MyGate QR pass at Gate 1.',
    category: 'General',
    audience: 'Guards, Vendors',
    dateLabel: 'Submitted 25 Nov 2026',
    readsCount: 0,
    status: 'waiting_approval',
  },
];

const NoticesScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<SCREENPARAMS>>();

  const [notices, setNotices] = useState<NoticeItemData[]>(INITIAL_NOTICES);
  const [activeTab, setActiveTab] = useState<NoticeStatus>('published');
  const [searchQuery, setSearchQuery] = useState('');
  const [showCategoryFilter, setShowCategoryFilter] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<
    'All' | NoticeCategory
  >('All');

  const filteredNotices = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return notices.filter(item => {
      if (item.status !== activeTab) {
        return false;
      }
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
  }, [notices, activeTab, selectedCategory, searchQuery]);

  const handleOpenCreateNotice = () => {
    navigation.navigate(CREATE_NOTICE_SCREEN, {
      onCreateNotice: (newNotice: NoticeItemData) => {
        setNotices(prev => [newNotice, ...prev]);
        setActiveTab(newNotice.status);
      },
    });
  };

  const handleNoticePress = (item: NoticeItemData) => {
    Alert.alert(item.title, `${item.message}\n\nAudience: ${item.audience}`);
  };

  return (
    <View style={styles.screen}>
      <View style={styles.topContainer}>
        <NoticeHeader
          title="Notices"
          onBackPress={() => navigation.goBack()}
          showAddButton
          onAddPress={handleOpenCreateNotice}
        />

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
            {CATEGORY_FILTERS.map(cat => {
              const active = selectedCategory === cat;
              return (
                <TouchableOpacity
                  key={cat}
                  activeOpacity={0.75}
                  onPress={() => setSelectedCategory(cat)}
                  style={[
                    styles.catChip,
                    active && styles.catChipActive,
                  ]}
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

        <NoticeFilterTabs
          tabs={FILTER_TABS}
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          containerStyle={styles.tabsSpacing}
        />

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>{SECTION_TITLES[activeTab]}</Text>
          <Text style={styles.countText}>
            {filteredNotices.length}{' '}
            {filteredNotices.length === 1 ? 'Notice' : 'Notices'}
          </Text>
        </View>
      </View>

      <FlatList
        data={filteredNotices}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <NoticeCard item={item} onPress={handleNoticePress} />
        )}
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
    paddingTop: hp(0.8),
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
  tabsSpacing: {
    marginTop: hp(1.6),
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
    textAlign: 'center',
    paddingHorizontal: wp(6),
  },
});
