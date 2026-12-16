import React, { useMemo, useState } from 'react';
import {
  Alert,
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
import { NoticeSearchBar } from '../../components/notices';
import {
  DailyHelpCard,
  DailyHelpItemData,
  DailyHelpStatus,
} from '../../components/dailyHelp';
import VectorIcon from '../../components/elements/VectorIcon';
import {
  ADD_DAILY_HELP_SCREEN,
  HELPER_APPLICATION_SCREEN,
} from '../../navigations/url';
import { SCREENPARAMS } from '../../navigations/types';

const INITIAL_HELPERS: DailyHelpItemData[] = [
  {
    id: 'dh-1',
    applicationCode: 'DH-0012',
    name: 'Sunita Devi',
    role: 'Housekeeping',
    flats: 'B-102, B-204, B-402',
    mobile: '+91 98765 43210',
    submittedBy: 'Flat B-402',
    submittedDate: '20 Nov 2026',
    status: 'pending',
    documentName: 'Identity document.pdf',
    documentType: 'Aadhaar Card',
  },
  {
    id: 'dh-2',
    applicationCode: 'DH-0013',
    name: 'Sunita Devi',
    role: 'Housekeeping',
    flats: 'B-102, B-204, B-402',
    mobile: '+91 98111 22334',
    submittedBy: 'Flat B-204',
    submittedDate: '19 Nov 2026',
    status: 'approved',
    documentName: 'Identity document.pdf',
    documentType: 'Aadhaar Card',
  },
  {
    id: 'dh-3',
    applicationCode: 'DH-0014',
    name: 'Ramesh Kumar',
    role: 'Driver',
    flats: 'A-301, C-104',
    mobile: '+91 98220 55667',
    submittedBy: 'Flat A-301',
    submittedDate: '18 Nov 2026',
    status: 'pending',
    documentName: 'Driving License.pdf',
    documentType: 'Driving License',
  },
  {
    id: 'dh-4',
    applicationCode: 'DH-0015',
    name: 'Lakshmi Nair',
    role: 'Cook',
    flats: 'A-102, B-305',
    mobile: '+91 98450 67890',
    submittedBy: 'Flat A-102',
    submittedDate: '17 Nov 2026',
    status: 'approved',
    documentName: 'Identity document.pdf',
    documentType: 'PAN Card',
  },
  {
    id: 'dh-5',
    applicationCode: 'DH-0016',
    name: 'Manoj Yadav',
    role: 'Gardener',
    flats: 'Common Area, Tower C',
    mobile: '+91 97654 32109',
    submittedBy: 'Society Admin',
    submittedDate: '15 Nov 2026',
    status: 'rejected',
    documentName: 'Identity document.pdf',
    documentType: 'Aadhaar Card',
  },
  {
    id: 'dh-6',
    applicationCode: 'DH-0017',
    name: 'Kiran Patel',
    role: 'Cook',
    flats: 'C-402',
    mobile: '+91 99001 44556',
    submittedBy: 'Flat C-402',
    submittedDate: '12 Nov 2026',
    status: 'suspended',
    documentName: 'Identity document.pdf',
    documentType: 'Voter ID',
  },
];

const ROLE_FILTERS = ['All', 'Housekeeping', 'Cook', 'Driver', 'Gardener'] as const;

const formatCount = (count: number): string =>
  count < 10 ? `0${count}` : String(count);

const DailyHelpScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<SCREENPARAMS>>();

  const [helpers, setHelpers] = useState<DailyHelpItemData[]>(INITIAL_HELPERS);
  const [activeTab, setActiveTab] = useState<DailyHelpStatus>('pending');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRole, setSelectedRole] = useState<string>('All');
  const [isFilterModalVisible, setIsFilterModalVisible] = useState(false);

  const tabCounts = useMemo(() => {
    const counts: Record<DailyHelpStatus, number> = {
      pending: 0,
      approved: 0,
      rejected: 0,
      suspended: 0,
    };
    helpers.forEach(item => {
      counts[item.status] += 1;
    });
    return counts;
  }, [helpers]);

  const filterTabs: Array<{ id: DailyHelpStatus; label: string }> = useMemo(
    () => [
      { id: 'pending', label: `Pending ${formatCount(tabCounts.pending)}` },
      { id: 'approved', label: `Approved ${formatCount(tabCounts.approved)}` },
      { id: 'rejected', label: `Rejected ${formatCount(tabCounts.rejected)}` },
      {
        id: 'suspended',
        label: `Suspended ${formatCount(tabCounts.suspended)}`,
      },
    ],
    [tabCounts],
  );

  const filteredHelpers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return helpers.filter(item => {
      if (item.status !== activeTab) {
        return false;
      }
      if (selectedRole !== 'All' && item.role !== selectedRole) {
        return false;
      }
      if (!query) {
        return true;
      }
      return (
        item.name.toLowerCase().includes(query) ||
        item.role.toLowerCase().includes(query) ||
        item.flats.toLowerCase().includes(query)
      );
    });
  }, [helpers, activeTab, selectedRole, searchQuery]);

  const handleOpenDetails = (helper: DailyHelpItemData) => {
    const mappedStatus: 'pending' | 'approved' | 'rejected' =
      helper.status === 'suspended' ? 'rejected' : helper.status;

    navigation.navigate(HELPER_APPLICATION_SCREEN, {
      application: {
        id: helper.id,
        applicationCode: helper.applicationCode,
        name: helper.name,
        submittedBy: helper.submittedBy,
        mobile: helper.mobile,
        role: helper.role,
        flatsServed: helper.flats,
        submittedDate: helper.submittedDate,
        status: mappedStatus,
        documentName: helper.documentName,
        documentType: helper.documentType,
      },
    });
  };

  const handleApprove = (helper: DailyHelpItemData) => {
    setHelpers(prev =>
      prev.map(item =>
        item.id === helper.id ? { ...item, status: 'approved' } : item,
      ),
    );
    Alert.alert('Helper approved', `${helper.name} has been approved.`);
  };

  const handleReject = (helper: DailyHelpItemData) => {
    Alert.alert('Reject Helper', `Reject ${helper.name}'s application?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Reject',
        style: 'destructive',
        onPress: () => {
          setHelpers(prev =>
            prev.map(item =>
              item.id === helper.id ? { ...item, status: 'rejected' } : item,
            ),
          );
        },
      },
    ]);
  };

  return (
    <View style={styles.screen}>
      <View style={styles.topContainer}>
        {/* Header with Back, Title, + and Search icons */}
        <View style={styles.headerRow}>
          <View style={styles.headerLeft}>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Go back"
              activeOpacity={0.7}
              onPress={() => navigation.goBack()}
              style={styles.backBtn}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <VectorIcon
                type="Feather"
                name="chevron-left"
                size={wp(5.8)}
                color={COLORS.darkText}
              />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Daily Help</Text>
          </View>

          <View style={styles.headerRight}>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Add helper"
              activeOpacity={0.7}
              onPress={() =>
                navigation.navigate(ADD_DAILY_HELP_SCREEN, {
                  onAddHelper: newHelper => {
                    setHelpers(prev => [newHelper, ...prev]);
                  },
                })
              }
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <VectorIcon
                type="Feather"
                name="plus"
                size={wp(5.4)}
                color={COLORS.darkText}
              />
            </TouchableOpacity>

            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Search helpers"
              activeOpacity={0.7}
              onPress={() => setIsFilterModalVisible(true)}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <VectorIcon
                type="Feather"
                name="search"
                size={wp(5)}
                color={COLORS.darkText}
              />
            </TouchableOpacity>
          </View>
        </View>

        <NoticeSearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search helper name or role"
          onFilterPress={() => setIsFilterModalVisible(true)}
          isFilterActive={selectedRole !== 'All'}
          containerStyle={styles.searchSpacing}
        />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabsRow}
        >
          {filterTabs.map(tab => {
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
          <Text style={styles.sectionTitle}>HELPER DIRECTORY</Text>
          <Text style={styles.countText}>{filteredHelpers.length}</Text>
        </View>
      </View>

      <FlatList
        data={filteredHelpers}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item, index }) => (
          <DailyHelpCard
            helper={item}
            onPress={handleOpenDetails}
            onApprove={handleApprove}
            onReject={handleReject}
            showDivider={index < filteredHelpers.length - 1}
          />
        )}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <VectorIcon
              type="MaterialCommunityIcons"
              name="account-hard-hat-outline"
              size={wp(9)}
              color={COLORS.mutedText}
            />
            <Text style={styles.emptyTitle}>No helpers found</Text>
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
              <Text style={styles.modalTitle}>Filter by Role</Text>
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

            {ROLE_FILTERS.map(role => {
              const isSelected = selectedRole === role;
              return (
                <TouchableOpacity
                  key={role}
                  activeOpacity={0.75}
                  onPress={() => {
                    setSelectedRole(role);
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
                    {role}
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

export default DailyHelpScreen;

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
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: hp(1.2),
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  backBtn: {
    marginRight: wp(2.5),
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.l2,
    color: COLORS.darkText,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(4),
  },
  searchSpacing: {
    marginTop: hp(0.8),
  },
  tabsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: hp(0.5),
    marginTop: hp(1.4),
    gap: wp(2.2),
  },
  tabChip: {
    paddingHorizontal: wp(4.2),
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
