import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Platform,
} from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import { NoticeHeader, NoticeSearchBar } from '../../components/notices';
import {
  ApprovalItemData,
  ApprovalRequestCard,
} from '../../components/approvals';
import VectorIcon from '../../components/elements/VectorIcon';
import {
  APPROVAL_CATEGORY_LIST_SCREEN,
  BOOKING_APPROVAL_DETAIL_SCREEN,
  PERMISSION_REQUEST_DETAIL_SCREEN,
  RESIDENT_REQUEST_DETAIL_SCREEN,
  VENDOR_REQUEST_DETAIL_SCREEN,
} from '../../navigations/url';
import { SCREENPARAMS } from '../../navigations/types';
import { useAppDispatch, useAppSelector } from '../../stores/hooks';
import { selectSocietyId } from '../Onboarding/Services/Auth.selector';
import { fetchVendorRequests } from './Services/ApprovalsSlices';
import {
  selectVendorRequests,
  selectVendorRequestsLoading,
} from './Services/ApprovalsSelectors';
import { mapVendorToApprovalItem } from './ApprovalScreen';

type CategoryListRouteProp = RouteProp<
  SCREENPARAMS,
  typeof APPROVAL_CATEGORY_LIST_SCREEN
>;

const STATUS_FILTERS = [
  { id: 'all', label: 'All requests' },
  { id: 'urgent', label: 'Waiting / Urgent' },
  { id: 'warning', label: 'Awaiting approval' },
] as const;

const PLACEHOLDER_BY_CATEGORY: Record<string, string> = {
  residents: 'Search name, flat or vehicle',
  permissions: 'Search permission, flat or request',
  vendors: 'Search vendor, service or pass',
};

const ApprovalCategoryListScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<SCREENPARAMS>>();
  const route = useRoute<CategoryListRouteProp>();
  const dispatch = useAppDispatch();

  const societyId = useAppSelector(selectSocietyId);
  const apiVendorRequests = useAppSelector(selectVendorRequests);
  const vendorRequestsLoading = useAppSelector(selectVendorRequestsLoading);

  const category = route.params?.category ?? 'residents';
  const title = route.params?.title ?? 'Resident requests';
  const routeItems = useMemo(
    () => route.params?.items ?? [],
    [route.params?.items],
  );

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [isFilterModalVisible, setIsFilterModalVisible] = useState(false);

  useEffect(() => {
    if (category !== 'vendors' || !societyId) {
      return;
    }
    dispatch(
      fetchVendorRequests({
        societyId,
        page: 1,
        limit: 20,
        status: 'pending',
        search: searchQuery.trim() || undefined,
      }),
    );
  }, [category, dispatch, searchQuery, societyId]);

  const items = useMemo(() => {
    if (category === 'vendors' && apiVendorRequests.length > 0) {
      return apiVendorRequests.map(mapVendorToApprovalItem);
    }
    if (category === 'vendors' && societyId && !vendorRequestsLoading) {
      return [];
    }
    return routeItems;
  }, [
    apiVendorRequests,
    category,
    routeItems,
    societyId,
    vendorRequestsLoading,
  ]);

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return items.filter(item => {
      if (statusFilter !== 'all' && item.badgeVariant !== statusFilter) {
        return false;
      }
      if (!query) {
        return true;
      }
      return (
        item.title.toLowerCase().includes(query) ||
        item.subtitle.toLowerCase().includes(query) ||
        (item.detailText && item.detailText.toLowerCase().includes(query))
      );
    });
  }, [items, searchQuery, statusFilter]);

  const handleItemPress = (item: ApprovalItemData) => {
    if (item.category === 'vendors') {
      navigation.navigate(VENDOR_REQUEST_DETAIL_SCREEN, { item });
    } else if (item.category === 'permissions') {
      const lower = item.title.toLowerCase();
      if (lower.includes('clubhouse') || lower.includes('booking')) {
        navigation.navigate(BOOKING_APPROVAL_DETAIL_SCREEN, { item });
      } else {
        navigation.navigate(PERMISSION_REQUEST_DETAIL_SCREEN, { item });
      }
    } else {
      navigation.navigate(RESIDENT_REQUEST_DETAIL_SCREEN, { item });
    }
  };

  return (
    <View style={styles.screen}>
      <View style={styles.topContainer}>
        <NoticeHeader title={title} onBackPress={() => navigation.goBack()} />

        <NoticeSearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder={
            PLACEHOLDER_BY_CATEGORY[category] || 'Search name, flat or vehicle'
          }
          onFilterPress={() => setIsFilterModalVisible(true)}
          isFilterActive={statusFilter !== 'all'}
          containerStyle={styles.searchSpacing}
        />
      </View>

      <FlatList
        data={filteredItems}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item, index }) => (
          <ApprovalRequestCard
            item={item}
            showDivider={index < filteredItems.length - 1}
            onPress={() => handleItemPress(item)}
          />
        )}
        ListEmptyComponent={
          category === 'vendors' && vendorRequestsLoading ? (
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
              <Text style={styles.emptyTitle}>No requests found</Text>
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
              <Text style={styles.modalTitle}>Filter Requests</Text>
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

            {STATUS_FILTERS.map(option => {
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

export default ApprovalCategoryListScreen;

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
