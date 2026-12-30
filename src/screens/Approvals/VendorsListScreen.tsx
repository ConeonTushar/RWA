import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import { NoticeHeader, NoticeSearchBar } from '../../components/notices';
import {
  ApprovalItemData,
  ApprovalRequestCard,
} from '../../components/approvals';
import VectorIcon from '../../components/elements/VectorIcon';
import { VENDOR_REQUEST_DETAIL_SCREEN } from '../../navigations/url';
import { SCREENPARAMS } from '../../navigations/types';
import { useAppDispatch, useAppSelector } from '../../stores/hooks';
import { selectSocietyId } from '../Onboarding/Services/Auth.selector';
import { fetchVendorRequests } from './Services/ApprovalsSlices';
import {
  selectVendorRequests,
  selectVendorRequestsLoading,
} from './Services/ApprovalsSelectors';
import { mapVendorToApprovalItem } from './ApprovalScreen';

const VENDOR_STATUS_FILTERS = [
  { id: 'all', label: 'All vendors' },
  { id: 'pending', label: 'Pending' },
  { id: 'approved', label: 'Approved' },
  { id: 'rejected', label: 'Rejected' },
] as const;

const VendorsListScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<SCREENPARAMS>>();
  const dispatch = useAppDispatch();

  const societyId = useAppSelector(selectSocietyId);
  const apiVendorRequests = useAppSelector(selectVendorRequests);
  const loading = useAppSelector(selectVendorRequestsLoading);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [isFilterModalVisible, setIsFilterModalVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const loadVendors = useCallback(async () => {
    if (!societyId) return;
    await dispatch(
      fetchVendorRequests({
        societyId,
        page: 1,
        limit: 20,
        status: statusFilter !== 'all' ? statusFilter : undefined,
        search: searchQuery.trim() || undefined,
      }),
    );
  }, [dispatch, searchQuery, societyId, statusFilter]);

  useEffect(() => {
    loadVendors();
  }, [loadVendors]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadVendors();
    setRefreshing(false);
  }, [loadVendors]);

  const items: ApprovalItemData[] = useMemo(
    () => apiVendorRequests.map(mapVendorToApprovalItem),
    [apiVendorRequests],
  );

  const handleItemPress = (item: ApprovalItemData) => {
    navigation.navigate(VENDOR_REQUEST_DETAIL_SCREEN, { item });
  };

  return (
    <View style={styles.screen}>
      <View style={styles.topContainer}>
        <NoticeHeader title="Vendors" onBackPress={() => navigation.goBack()} />

        <NoticeSearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search vendor, service or pass"
          onFilterPress={() => setIsFilterModalVisible(true)}
          isFilterActive={statusFilter !== 'all'}
          containerStyle={styles.searchSpacing}
        />
      </View>

      <FlatList
        data={items}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[COLORS.greenPrimary]}
            tintColor={COLORS.greenPrimary}
          />
        }
        renderItem={({ item, index }) => (
          <ApprovalRequestCard
            item={item}
            showDivider={index < items.length - 1}
            onPress={() => handleItemPress(item)}
          />
        )}
        ListEmptyComponent={
          loading ? (
            <View style={styles.emptyState}>
              <ActivityIndicator size="large" color={COLORS.greenPrimary} />
            </View>
          ) : (
            <View style={styles.emptyState}>
              <VectorIcon
                type="MaterialCommunityIcons"
                name="clipboard-check-outline"
                size={wp(9)}
                color={COLORS.mutedText}
              />
              <Text style={styles.emptyTitle}>No vendors found</Text>
              <Text style={styles.emptySubtitle}>
                Try adjusting your search or filter criteria.
              </Text>
            </View>
          )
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
              <Text style={styles.modalTitle}>Filter Vendors</Text>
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

            {VENDOR_STATUS_FILTERS.map(option => {
              const isSelected = statusFilter === option.id;
              return (
                <TouchableOpacity
                  key={option.id}
                  activeOpacity={0.75}
                  onPress={() => {
                    setStatusFilter(option.id);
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
                    {option.label}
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

export default VendorsListScreen;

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
  searchSpacing: {
    marginTop: hp(1),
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
    padding: wp(4.5),
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: hp(1.2),
  },
  modalTitle: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
  },
  modalOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: hp(1.4),
    paddingHorizontal: wp(3),
    borderRadius: wp(2.5),
  },
  modalOptionSelected: {
    backgroundColor: COLORS.lightGrey,
  },
  modalOptionText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.tiny,
    color: COLORS.darkText,
  },
  modalOptionTextSelected: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    color: COLORS.greenPrimary,
  },
});
