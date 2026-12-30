import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import moment from 'moment';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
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
import SubmitButton from '../../components/elements/SubmitButton';
import {
  ADD_DAILY_HELP_SCREEN,
  HELPER_APPLICATION_SCREEN,
} from '../../navigations/url';
import { SCREENPARAMS } from '../../navigations/types';
import { useAppDispatch, useAppSelector } from '../../stores/hooks';
import { showToast } from '../../services/helper';
import {
  fetchDailyHelpers,
  updateDailyHelperStatus,
} from './Services/DailyHelpSlices';
import {
  selectDailyHelpers,
  selectDailyHelpListLoading,
  selectDailyHelpSummary,
} from './Services/DailyHelpSelectors';
import {
  DailyHelpApiItem,
  DailyHelpApiStatus,
} from './Services/DailyHelpTypes';

const ROLE_FILTERS = ['All', 'Maid', 'Cook', 'Driver', 'Gardener'] as const;

const formatCount = (count: number): string =>
  count < 10 ? `0${count}` : String(count);

const formatWorkType = (workType?: string | null): string => {
  if (!workType) return 'Helper';
  return workType.charAt(0).toUpperCase() + workType.slice(1);
};

const mapApiStatusToCardStatus = (
  status?: DailyHelpApiStatus | string,
): DailyHelpStatus => {
  if (status === 'approved') return 'approved';
  if (status === 'rejected') return 'rejected';
  if (status === 'paused' || status === 'removed') return 'suspended';
  return 'pending';
};

const mapTabToApiStatus = (tab: DailyHelpStatus): DailyHelpApiStatus => {
  if (tab === 'suspended') return 'paused';
  return tab;
};

const mapApiItemToCardData = (item: DailyHelpApiItem): DailyHelpItemData => ({
  id: String(item.assignmentId),
  assignmentId: item.assignmentId,
  helperId: item.helperId,
  societyId: item.societyId,
  societyName: item.societyName,
  flatId: item.flatId,
  residentMemberId: item.residentMemberId,
  applicationCode: `DH-${item.assignmentId}`,
  name: item.helperName,
  role: formatWorkType(item.workType),
  flats: item.flatId ? `Flat ${item.flatId}` : '-',
  mobile: item.mobile ? `+91 ${item.mobile}` : '-',
  submittedBy: item.flatId ? `Flat ${item.flatId}` : item.societyName || 'RWA',
  submittedDate: item.createdAt
    ? moment(item.createdAt).format('DD MMM YYYY')
    : '-',
  status: mapApiStatusToCardStatus(item.assignmentStatus),
  documentName: 'Identity document',
  documentType: 'Aadhaar',
  profileImage: item.profileImage || undefined,
  workingDays: item.workingDays,
  arrivalTime: item.arrivalTime,
});

const DailyHelpScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<SCREENPARAMS>>();
  const dispatch = useAppDispatch();

  const apiHelpers = useAppSelector(selectDailyHelpers);
  const summary = useAppSelector(selectDailyHelpSummary);
  const listLoading = useAppSelector(selectDailyHelpListLoading);

  const [activeTab, setActiveTab] = useState<DailyHelpStatus>('pending');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedRole, setSelectedRole] = useState<string>('All');
  const [isFilterModalVisible, setIsFilterModalVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery.trim());
    }, 350);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const loadHelpers = useCallback(async () => {
    await dispatch(
      fetchDailyHelpers({
        page: 1,
        limit: 50,
        status: mapTabToApiStatus(activeTab),
        search: debouncedSearch || undefined,
        workType:
          selectedRole !== 'All' ? selectedRole.toLowerCase() : undefined,
      }),
    );
  }, [dispatch, activeTab, debouncedSearch, selectedRole]);

  useFocusEffect(
    useCallback(() => {
      loadHelpers();
    }, [loadHelpers]),
  );

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadHelpers();
    setRefreshing(false);
  }, [loadHelpers]);

  const helpers = useMemo(
    () => apiHelpers.map(mapApiItemToCardData),
    [apiHelpers],
  );

  const filterTabs: Array<{ id: DailyHelpStatus; label: string }> = useMemo(
    () => [
      {
        id: 'pending',
        label: `Pending (${formatCount(summary.pending ?? 0)})`,
      },
      {
        id: 'approved',
        label: `Approved (${formatCount(summary.approved ?? 0)})`,
      },
      {
        id: 'rejected',
        label: `Rejected (${formatCount(summary.rejected ?? 0)})`,
      },
      {
        id: 'suspended',
        label: `Paused ${formatCount(summary.paused ?? 0)}`,
      },
    ],
    [summary],
  );

  const handleAddHelper = () => {
    navigation.navigate(ADD_DAILY_HELP_SCREEN, {
      onAddHelper: () => {
        loadHelpers();
      },
    });
  };

  const handleOpenDetails = (helper: DailyHelpItemData) => {
    const mappedStatus: 'pending' | 'approved' | 'rejected' =
      helper.status === 'suspended' ? 'rejected' : helper.status;

    navigation.navigate(HELPER_APPLICATION_SCREEN, {
      assignmentId: helper.assignmentId ?? helper.id,
      application: {
        id: helper.id,
        assignmentId: helper.assignmentId,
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
        profileImage: helper.profileImage,
        societyName: helper.societyName,
        workingDays: helper.workingDays,
      },
    });
  };

  const handleApprove = async (helper: DailyHelpItemData) => {
    const targetId = helper.assignmentId ?? helper.id;
    const result = await dispatch(
      updateDailyHelperStatus({
        assignmentId: targetId,
        action: 'approve',
        remarks: 'Approved by RWA',
      }),
    );

    if (updateDailyHelperStatus.fulfilled.match(result)) {
      showToast({
        type: 'success',
        title: 'Helper approved',
        message: `${helper.name} has been approved.`,
      });
      loadHelpers();
    } else {
      Alert.alert(
        'Error',
        (result.payload as string) || 'Failed to approve helper.',
      );
    }
  };

  const handleReject = (helper: DailyHelpItemData) => {
    Alert.alert('Reject Helper', `Reject ${helper.name}'s application?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Reject',
        style: 'destructive',
        onPress: async () => {
          const targetId = helper.assignmentId ?? helper.id;
          const result = await dispatch(
            updateDailyHelperStatus({
              assignmentId: targetId,
              action: 'reject',
              remarks: 'Rejected by RWA',
            }),
          );

          if (updateDailyHelperStatus.fulfilled.match(result)) {
            showToast({
              type: 'success',
              title: 'Application rejected',
              message: `${helper.name}'s application has been rejected.`,
            });
            loadHelpers();
          } else {
            Alert.alert(
              'Error',
              (result.payload as string) || 'Failed to reject helper.',
            );
          }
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
              onPress={handleAddHelper}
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
          placeholder="Search helper name or mobile"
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
          <Text style={styles.countText}>({helpers.length})</Text>
        </View>
      </View>

      {listLoading && !refreshing && helpers.length === 0 ? (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color={COLORS.darkBtn} />
        </View>
      ) : (
        <FlatList
          data={helpers}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={[COLORS.darkBtn]}
            />
          }
          renderItem={({ item, index }) => (
            <DailyHelpCard
              helper={item}
              onPress={handleOpenDetails}
              onApprove={handleApprove}
              onReject={handleReject}
              showDivider={index < helpers.length - 1}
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
      )}

      <View style={styles.bottomFooter}>
        <SubmitButton
          title="Add Helper"
          onPress={handleAddHelper}
          containerStyle={styles.addBtnContainer}
        />
      </View>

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
    paddingTop: Platform.OS === 'ios' ? hp(0.8) : 0,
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
  loaderContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: hp(8),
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
  bottomFooter: {
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.cardBorder,
    paddingHorizontal: wp(5),
    paddingTop: hp(1.4),
    paddingBottom: Platform.OS === 'ios' ? hp(3) : hp(2),
  },
  addBtnContainer: {
    paddingTop: 0,
  },
});
