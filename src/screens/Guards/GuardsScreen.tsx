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
  GuardCard,
  GuardDutyFilter,
  GuardItemData,
} from '../../components/guards';
import VectorIcon from '../../components/elements/VectorIcon';
import { ADD_GUARD_SCREEN, GUARD_DETAIL_SCREEN } from '../../navigations/url';
import { SCREENPARAMS } from '../../navigations/types';

const DUTY_TABS: Array<{ id: GuardDutyFilter; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'on_duty', label: 'On duty' },
  { id: 'off_duty', label: 'Off duty' },
];

const INITIAL_GUARDS: GuardItemData[] = [
  {
    id: 'grd-1',
    guardCode: 'GRD-001',
    name: 'Amit Kumar',
    gate: 'Main Gate',
    shift: 'Morning',
    isOnDuty: true,
    mobile: '98XXX 12345',
    submittedDate: '20 Nov 2026',
    workingDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    pin: '6733',
    documentName: 'Identity document.pdf',
    documentType: 'Aadhaar Card',
  },
  {
    id: 'grd-2',
    guardCode: 'GRD-002',
    name: 'Sunita Devi',
    gate: 'Gate 2',
    shift: 'Morning',
    isOnDuty: true,
    mobile: '98XXX 54321',
    submittedDate: '20 Nov 2026',
    workingDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    pin: '4821',
    documentName: 'Identity document.pdf',
    documentType: 'Aadhaar Card',
  },
  {
    id: 'grd-3',
    guardCode: 'GRD-003',
    name: 'Rakesh Singh',
    gate: 'Back Gate',
    shift: 'Night',
    isOnDuty: false,
    mobile: '98XXX 67890',
    submittedDate: '18 Nov 2026',
    workingDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    pin: '1924',
    documentName: 'Identity document.pdf',
    documentType: 'Voter ID',
  },
];

const GuardsScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<SCREENPARAMS>>();

  const [guards, setGuards] = useState<GuardItemData[]>(INITIAL_GUARDS);
  const [activeTab, setActiveTab] = useState<GuardDutyFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredGuards = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return guards.filter(item => {
      if (activeTab === 'on_duty' && !item.isOnDuty) {
        return false;
      }
      if (activeTab === 'off_duty' && item.isOnDuty) {
        return false;
      }
      if (!query) {
        return true;
      }
      return (
        item.name.toLowerCase().includes(query) ||
        item.guardCode.toLowerCase().includes(query) ||
        item.gate.toLowerCase().includes(query)
      );
    });
  }, [guards, activeTab, searchQuery]);

  const handleAddGuard = () => {
    navigation.navigate(ADD_GUARD_SCREEN, {
      onAddGuard: (newGuard: GuardItemData) => {
        setGuards(prev => [newGuard, ...prev]);
      },
    });
  };

  const handleGuardPress = (guard: GuardItemData) => {
    navigation.navigate(GUARD_DETAIL_SCREEN, { guard });
  };

  return (
    <View style={styles.screen}>
      <View style={styles.topContainer}>
        <NoticeHeader
          title="Guards"
          onBackPress={() => navigation.goBack()}
          showAddButton
          onAddPress={handleAddGuard}
        />

        <NoticeSearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search guards"
          containerStyle={styles.searchSpacing}
        />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabsRow}
        >
          {DUTY_TABS.map(tab => {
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
          <Text style={styles.sectionTitle}>GUARD DIRECTORY</Text>
          <Text style={styles.countText}>{filteredGuards.length}</Text>
        </View>
      </View>

      <FlatList
        data={filteredGuards}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <GuardCard guard={item} onPress={handleGuardPress} />
        )}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <VectorIcon
              type="MaterialCommunityIcons"
              name="shield-account-outline"
              size={wp(9)}
              color={COLORS.mutedText}
            />
            <Text style={styles.emptyTitle}>No guards found</Text>
            <Text style={styles.emptySubtitle}>
              Tap + to add a new security guard.
            </Text>
          </View>
        }
      />
    </View>
  );
};

export default GuardsScreen;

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
