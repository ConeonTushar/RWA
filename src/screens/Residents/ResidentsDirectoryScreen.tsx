import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Modal,
  Pressable,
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
  ResidentCard,
  ResidentCategory,
  ResidentItemData,
} from '../../components/residents';
import VectorIcon from '../../components/elements/VectorIcon';
import { RESIDENT_DETAIL_SCREEN } from '../../navigations/url';
import { SCREENPARAMS } from '../../navigations/types';

const FILTER_TABS: Array<{ id: ResidentCategory; label: string }> = [
  { id: 'owners', label: 'Owners' },
  { id: 'tenants', label: 'Tenants' },
  { id: 'pending', label: 'Pending' },
  { id: 'blocked', label: 'Blocked' },
];

const TOWER_FILTERS = ['All', 'Tower A', 'Tower B', 'Tower C'] as const;

const MOCK_RESIDENTS: ResidentItemData[] = [
  {
    id: 'res-1',
    name: 'Rahul Sharma',
    flatNumber: 'B-402',
    tower: 'Tower B',
    roleLabel: 'Guest',
    phone: '+91 98765 43210',
    category: 'owners',
    status: 'Active',
  },
  {
    id: 'res-2',
    name: 'Ananya Verma',
    flatNumber: 'A-104',
    tower: 'Tower A',
    roleLabel: 'Owner',
    phone: '+91 98111 22334',
    category: 'owners',
    status: 'Active',
  },
  {
    id: 'res-3',
    name: 'Vikram Malhotra',
    flatNumber: 'C-803',
    tower: 'Tower C',
    roleLabel: 'Owner',
    phone: '+91 98220 55667',
    category: 'owners',
    status: 'Active',
  },
  {
    id: 'res-4',
    name: 'Priya Nair',
    flatNumber: 'A-302',
    tower: 'Tower A',
    roleLabel: 'Co-owner',
    phone: '+91 98990 11223',
    category: 'owners',
    status: 'Active',
  },
  {
    id: 'res-5',
    name: 'Karan Mehta',
    flatNumber: 'B-201',
    tower: 'Tower B',
    roleLabel: 'Tenant',
    phone: '+91 97654 32109',
    category: 'tenants',
    status: 'Active',
  },
  {
    id: 'res-6',
    name: 'Sneha Kulkarni',
    flatNumber: 'C-504',
    tower: 'Tower C',
    roleLabel: 'Tenant',
    phone: '+91 98450 67890',
    category: 'tenants',
    status: 'Active',
  },
  {
    id: 'res-7',
    name: 'Arjun Reddy',
    flatNumber: 'A-601',
    tower: 'Tower A',
    roleLabel: 'Tenant',
    phone: '+91 99001 44556',
    category: 'pending',
    status: 'Pending',
  },
  {
    id: 'res-8',
    name: 'Meera Joshi',
    flatNumber: 'B-105',
    tower: 'Tower B',
    roleLabel: 'Owner',
    phone: '+91 98332 77889',
    category: 'pending',
    status: 'Pending',
  },
  {
    id: 'res-9',
    name: 'Rohan Kapoor',
    flatNumber: 'C-202',
    tower: 'Tower C',
    roleLabel: 'Guest',
    phone: '+91 98102 33445',
    category: 'blocked',
    status: 'Blocked',
  },
];

const ResidentsDirectoryScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<SCREENPARAMS>>();

  const [activeTab, setActiveTab] = useState<ResidentCategory>('owners');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTower, setSelectedTower] = useState<string>('All');
  const [isFilterModalVisible, setIsFilterModalVisible] = useState(false);

  const filteredResidents = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return MOCK_RESIDENTS.filter(item => {
      if (item.category !== activeTab) {
        return false;
      }
      if (selectedTower !== 'All' && item.tower !== selectedTower) {
        return false;
      }
      if (!query) {
        return true;
      }
      return (
        item.name.toLowerCase().includes(query) ||
        item.flatNumber.toLowerCase().includes(query) ||
        item.phone.toLowerCase().includes(query)
      );
    });
  }, [activeTab, searchQuery, selectedTower]);

  return (
    <View style={styles.screen}>
      <View style={styles.topContainer}>
        <NoticeHeader
          title="Residents Directory"
          onBackPress={() => navigation.goBack()}
        />

        <NoticeSearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search name, flat or phone"
          onFilterPress={() => setIsFilterModalVisible(true)}
          isFilterActive={selectedTower !== 'All'}
          containerStyle={styles.searchSpacing}
        />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabsRow}
        >
          {FILTER_TABS.map(tab => {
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
          <Text style={styles.sectionTitle}>RESIDENTS</Text>
          <Text style={styles.countText}>{filteredResidents.length}</Text>
        </View>
      </View>

      <FlatList
        data={filteredResidents}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item, index }) => (
          <ResidentCard
            resident={item}
            onPress={selected =>
              navigation.navigate(RESIDENT_DETAIL_SCREEN, {
                resident: selected,
              })
            }
            showDivider={index < filteredResidents.length - 1}
          />
        )}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <VectorIcon
              type="MaterialCommunityIcons"
              name="account-group-outline"
              size={wp(9)}
              color={COLORS.mutedText}
            />
            <Text style={styles.emptyTitle}>No residents found</Text>
            <Text style={styles.emptySubtitle}>
              Try adjusting your search or filter criteria.
            </Text>
          </View>
        }
      />

      <Modal
        visible={isFilterModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsFilterModalVisible(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setIsFilterModalVisible(false)}
        >
          <Pressable style={styles.modalCard} onPress={() => {}}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Filter by Tower</Text>
              <TouchableOpacity
                onPress={() => setIsFilterModalVisible(false)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <VectorIcon
                  type="Feather"
                  name="x"
                  size={wp(5)}
                  color={COLORS.textSecondary}
                />
              </TouchableOpacity>
            </View>

            {TOWER_FILTERS.map(tower => {
              const isSelected = selectedTower === tower;
              return (
                <TouchableOpacity
                  key={tower}
                  activeOpacity={0.75}
                  onPress={() => {
                    setSelectedTower(tower);
                    setIsFilterModalVisible(false);
                  }}
                  style={[
                    styles.modalOption,
                    isSelected && styles.modalOptionSelected,
                  ]}
                >
                  <Text
                    style={[
                      styles.modalOptionText,
                      isSelected && styles.modalOptionTextSelected,
                    ]}
                  >
                    {tower}
                  </Text>
                  {isSelected ? (
                    <VectorIcon
                      type="Feather"
                      name="check"
                      size={wp(4.2)}
                      color={COLORS.greenPrimary}
                    />
                  ) : null}
                </TouchableOpacity>
              );
            })}
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
};

export default ResidentsDirectoryScreen;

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
    color: COLORS.darkText,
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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 15, 17, 0.35)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: wp(8),
  },
  modalCard: {
    width: '100%',
    backgroundColor: COLORS.white,
    borderRadius: wp(4),
    padding: wp(5),
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: hp(1.5),
  },
  modalTitle: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.l2,
    color: COLORS.darkText,
  },
  modalOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: hp(1.3),
    paddingHorizontal: wp(3.5),
    borderRadius: wp(2.5),
    marginBottom: hp(0.6),
  },
  modalOptionSelected: {
    backgroundColor: COLORS.approvalChipActiveBg,
  },
  modalOptionText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
  },
  modalOptionTextSelected: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    color: COLORS.approvalChipActiveText,
  },
});
