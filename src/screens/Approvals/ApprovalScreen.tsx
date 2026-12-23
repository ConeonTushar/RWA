import React, { useState, useMemo, useCallback } from 'react';
import {
  StyleSheet,
  View,
  ScrollView,
  StatusBar,
  Platform,
  TextInput,
  TouchableOpacity,
  Text,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import {
  ApprovalHeader,
  ApprovalStatsSummary,
  ApprovalFilterTabs,
  ApprovalSectionHeader,
  ApprovalRequestCard,
  ApprovalItemData,
  FilterTabItem,
} from '../../components/approvals';
import VectorIcon from '../../components/elements/VectorIcon';
import {
  APPROVAL_CATEGORY_LIST_SCREEN,
  LOCAL_BUSINESS_DETAIL_SCREEN,
  LOCAL_BUSINESSES_SCREEN,
  NOTIFICATIONS_SCREEN,
  RESIDENT_REQUEST_DETAIL_SCREEN,
  VENDOR_REQUEST_DETAIL_SCREEN,
} from '../../navigations/url';
import { useAppDispatch, useAppSelector } from '../../stores/hooks';
import { selectSocietyId } from '../Onboarding/Services/Auth.selector';
import {
  fetchResidentApprovals,
  fetchVendorRequests,
} from './Services/ApprovalsSlices';
import {
  selectApprovalBusinesses,
  selectApprovalsSummary,
  selectApprovalsTabs,
  selectResidentApprovals,
  selectResidentApprovalsLoading,
  selectVendorApprovals,
} from './Services/ApprovalsSelectors';
import {
  LocalBusinessItem,
  ResidentApprovalListItem,
  VendorApprovalListItem,
} from './Services/ApprovalsTypes';

const mapResidentToApprovalItem = (
  item: ResidentApprovalListItem,
): ApprovalItemData => {
  const flatPart = item.flatNumber ? `Flat ${item.flatNumber}` : '';
  const rolePart = item.requestedRole || '';
  const fallbackSubtitle =
    flatPart && rolePart ? `${flatPart} · ${rolePart}` : flatPart || rolePart;

  const badgeLabel =
    item.waitingLabel ||
    (typeof item.waitingDays === 'number'
      ? `Waiting ${item.waitingDays} ${item.waitingDays === 1 ? 'day' : 'days'}`
      : item.status || 'Pending');

  const isUrgent =
    (typeof item.waitingDays === 'number' && item.waitingDays >= 2) ||
    (item.status || '').toLowerCase() === 'overdue' ||
    badgeLabel.toLowerCase().includes('waiting');

  return {
    id: String(item.id),
    category: 'residents',
    title: item.fullName || 'Unknown Resident',
    subtitle: item.subtitle || fallbackSubtitle,
    badgeLabel,
    badgeVariant: isUrgent ? 'urgent' : 'warning',
    detailText: item.requestedRole
      ? `Requested role: ${item.requestedRole}`
      : undefined,
    showDetailBullet: true,
    submittedText: item.submittedLabel || item.submittedAt || undefined,
    profileImage: item.profileImage || undefined,
    phoneNumber: item.phoneNumber || undefined,
    vehicleNumber: item.vehicleNumber || undefined,
    flatNumber: item.flatNumber || undefined,
    towerName: item.towerName || undefined,
    requestedRole: item.requestedRole || undefined,
    status: item.status || undefined,
  };
};

export const mapVendorToApprovalItem = (
  item: VendorApprovalListItem,
): ApprovalItemData => {
  const normalizedStatus = (item.status || '').trim().toLowerCase();
  const isApproved = normalizedStatus === 'approved';
  const isRejected = normalizedStatus === 'rejected';

  const badgeLabel =
    item.waitingLabel ||
    (typeof item.waitingDays === 'number'
      ? `Waiting ${item.waitingDays} ${item.waitingDays === 1 ? 'day' : 'days'}`
      : isApproved
      ? 'Approved'
      : isRejected
      ? 'Rejected'
      : item.status || 'Pending');

  const isUrgent =
    isRejected ||
    (typeof item.waitingDays === 'number' && item.waitingDays >= 2) ||
    normalizedStatus === 'overdue';

  const badgeVariant = isApproved ? 'success' : isUrgent ? 'urgent' : 'warning';

  const serviceLabel = item.serviceType || item.businessType || '';
  const detailText =
    item.requestNote ||
    (item.merchantCode
      ? `Merchant ID: ${item.merchantCode}`
      : serviceLabel
      ? `Service: ${serviceLabel}`
      : undefined);

  return {
    id: `vendor-${item.merchantId}`,
    category: 'vendors',
    title: item.shopName || item.fullName || 'Unknown Vendor',
    subtitle: item.subtitle || serviceLabel,
    badgeLabel,
    badgeVariant,
    detailText,
    showDetailBullet: Boolean(detailText),
    submittedText: item.submittedLabel || item.submittedAt || undefined,
    profileImage: item.profileImage || undefined,
    phoneNumber: item.phoneNumber || undefined,
    status: item.status || undefined,
    requestId: item.requestId,
    merchantId: item.merchantId,
    merchantCode: item.merchantCode || undefined,
    businessType: item.businessType || undefined,
    serviceType: item.serviceType || undefined,
    shopName: item.shopName || undefined,
  };
};

export const mapBusinessToApprovalItem = (
  item: LocalBusinessItem,
): ApprovalItemData => {
  const normalizedStatus = (item.status || '').trim().toLowerCase();
  const isApproved = normalizedStatus === 'approved';
  const isRejected = normalizedStatus === 'rejected';

  const badgeLabel = isApproved
    ? 'Approved'
    : isRejected
    ? 'Rejected'
    : item.status
    ? item.status.charAt(0).toUpperCase() + item.status.slice(1)
    : 'Pending';

  const badgeVariant = isApproved
    ? 'success'
    : isRejected
    ? 'urgent'
    : 'warning';

  const subtitle =
    [item.category, item.subcategory || item.towerFlat]
      .filter(Boolean)
      .join(' · ') || 'Local Business';

  const detailText = item.ownerName
    ? `Owner: ${item.ownerName}`
    : item.description || undefined;

  return {
    id: `business-${item.id}`,
    category: 'businesses',
    title: item.businessName || item.ownerName || 'Local Business',
    subtitle,
    badgeLabel,
    badgeVariant,
    detailText,
    showDetailBullet: Boolean(detailText),
    submittedText: item.createdAt || undefined,
    profileImage: item.logoUrl || item.coverImageUrl || undefined,
    phoneNumber: item.mobileNumber || undefined,
    status: item.status || undefined,
    businessId: item.id,
    businessItem: item,
  };
};

const ApprovalScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const dispatch = useAppDispatch();

  const societyId = useAppSelector(selectSocietyId);
  const summary = useAppSelector(selectApprovalsSummary);
  const tabs = useAppSelector(selectApprovalsTabs);
  const residentApprovals = useAppSelector(selectResidentApprovals);
  const vendorApprovals = useAppSelector(selectVendorApprovals);
  const approvalBusinesses = useAppSelector(selectApprovalBusinesses);
  const listLoading = useAppSelector(selectResidentApprovalsLoading);

  const [activeTab, setActiveTab] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isSearchVisible, setIsSearchVisible] = useState<boolean>(false);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  const loadApprovals = useCallback(async () => {
    await dispatch(fetchResidentApprovals({ societyId, page: 1, limit: 20 }));
  }, [dispatch, societyId]);

  useFocusEffect(
    useCallback(() => {
      loadApprovals();
    }, [loadApprovals]),
  );

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadApprovals();
    setRefreshing(false);
  }, [loadApprovals]);

  const residentItems = useMemo(
    () => residentApprovals.map(mapResidentToApprovalItem),
    [residentApprovals],
  );

  const vendorItems = useMemo(
    () => vendorApprovals.map(mapVendorToApprovalItem),
    [vendorApprovals],
  );

  const businessItems = useMemo(
    () => approvalBusinesses.map(mapBusinessToApprovalItem),
    [approvalBusinesses],
  );

  const approvalItems = useMemo(
    () => [...residentItems, ...vendorItems, ...businessItems],
    [residentItems, vendorItems, businessItems],
  );

  // Dynamic filter tab items with live counts from API
  const filterTabs: FilterTabItem[] = useMemo(() => {
    const residentCount = tabs?.residents ?? residentItems.length;
    const vendorsCount = tabs?.vendors ?? vendorItems.length;
    const businessesCount = tabs?.businesses ?? businessItems.length;
    const permissionsCount = tabs?.permissions ?? 0;
    const allCount =
      tabs?.all ??
      residentCount + vendorsCount + businessesCount + permissionsCount;

    return [
      { id: 'all', label: 'All', count: allCount },
      { id: 'residents', label: 'Residents', count: residentCount },
      { id: 'vendors', label: 'Vendors', count: vendorsCount },
      { id: 'businesses', label: 'Local Business', count: businessesCount },
      { id: 'permissions', label: 'Permissions', count: permissionsCount },
    ];
  }, [businessItems.length, residentItems.length, tabs, vendorItems.length]);

  const pendingFormattedCount = useMemo(() => {
    const pendingItem = summary.find(s => s.id === 'pending_approvals');
    if (pendingItem?.formattedCount) return pendingItem.formattedCount;
    if (typeof pendingItem?.count === 'number') {
      return String(pendingItem.count).padStart(2, '0');
    }
    return String(approvalItems.length).padStart(2, '0');
  }, [summary, approvalItems.length]);

  const overdueFormattedCount = useMemo(() => {
    const overdueItem = summary.find(s => s.id === 'overdue');
    if (overdueItem?.formattedCount) return overdueItem.formattedCount;
    if (typeof overdueItem?.count === 'number') {
      return String(overdueItem.count).padStart(2, '0');
    }
    return '00';
  }, [summary]);

  // Filter items according to active tab and search query
  const filteredItems = useMemo(() => {
    let items = approvalItems;

    if (activeTab !== 'all') {
      items = items.filter(item => item.category === activeTab);
    }

    if (searchQuery.trim().length > 0) {
      const q = searchQuery.toLowerCase().trim();
      items = items.filter(
        item =>
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          (item.detailText && item.detailText.toLowerCase().includes(q)) ||
          (item.flatNumber && item.flatNumber.toLowerCase().includes(q)) ||
          (item.phoneNumber && item.phoneNumber.toLowerCase().includes(q)) ||
          (item.vehicleNumber &&
            item.vehicleNumber.toLowerCase().includes(q)) ||
          (item.merchantCode && item.merchantCode.toLowerCase().includes(q)),
      );
    }

    return items;
  }, [approvalItems, activeTab, searchQuery]);

  // Separate filtered items into sections
  const residentRequests = useMemo(
    () => filteredItems.filter(item => item.category === 'residents'),
    [filteredItems],
  );

  const vendorRequests = useMemo(
    () => filteredItems.filter(item => item.category === 'vendors'),
    [filteredItems],
  );

  const businessRequests = useMemo(
    () => filteredItems.filter(item => item.category === 'businesses'),
    [filteredItems],
  );

  const handleNotificationPress = () => {
    navigation.navigate(NOTIFICATIONS_SCREEN);
  };

  const handleLocalBusinessesPress = () => {
    navigation.navigate(LOCAL_BUSINESSES_SCREEN);
  };

  const handleToggleSearch = () => {
    setIsSearchVisible(prev => {
      if (prev) {
        setSearchQuery('');
      }
      return !prev;
    });
  };

  const handleItemPress = (item: ApprovalItemData) => {
    if (item.category === 'vendors') {
      navigation.navigate(VENDOR_REQUEST_DETAIL_SCREEN, { item });
      return;
    }
    if (item.category === 'businesses') {
      navigation.navigate(LOCAL_BUSINESS_DETAIL_SCREEN, {
        businessId: item.businessId ?? item.id,
        business: item.businessItem,
      });
      return;
    }
    navigation.navigate(RESIDENT_REQUEST_DETAIL_SCREEN, { item });
  };

  const handleViewAll = (
    category: 'residents' | 'vendors',
    title: string,
    items: ApprovalItemData[],
  ) => {
    if (category === 'vendors' && societyId) {
      dispatch(
        fetchVendorRequests({
          societyId,
          page: 1,
          limit: 20,
          status: 'pending',
        }),
      );
    }
    navigation.navigate(APPROVAL_CATEGORY_LIST_SCREEN, {
      category,
      title,
      items,
    });
  };

  return (
    <View style={styles.screen}>
      <StatusBar
        barStyle="dark-content"
        {...(Platform.OS === 'android'
          ? { backgroundColor: COLORS.white }
          : {})}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[COLORS.greenPrimary]}
            tintColor={COLORS.greenPrimary}
          />
        }
      >
        {/* Top Header */}
        <ApprovalHeader
          title="Approvals"
          subtitle="Review and take action on society requests."
          onSearchPress={handleToggleSearch}
          onNotificationPress={handleNotificationPress}
          hasUnreadNotification={true}
        />

        {/* Local Businesses Button */}
        <TouchableOpacity
          style={styles.localBusinessButton}
          activeOpacity={0.75}
          onPress={handleLocalBusinessesPress}
        >
          <View style={styles.localBusinessLeft}>
            <View style={styles.localBusinessIconBox}>
              <VectorIcon
                type="MaterialCommunityIcons"
                name="storefront-outline"
                size={wp(5)}
                color={COLORS.greenPrimary}
              />
            </View>
            <View style={styles.localBusinessTextBox}>
              <Text style={styles.localBusinessTitle}>Local Businesses</Text>
              <Text style={styles.localBusinessSubtitle}>
                Review and manage local business listings
              </Text>
            </View>
          </View>
          <VectorIcon
            type="Feather"
            name="chevron-right"
            size={wp(4.8)}
            color={COLORS.textSecondary}
          />
        </TouchableOpacity>

        {/* Collapsible Search Bar */}
        {isSearchVisible && (
          <View style={styles.searchBarContainer}>
            <VectorIcon
              type="Feather"
              name="search"
              size={wp(4.2)}
              color={COLORS.textSecondary}
              style={styles.searchIcon}
            />
            <TextInput
              style={styles.searchInput}
              placeholder="Search by name, flat or request..."
              placeholderTextColor={COLORS.placeholder}
              value={searchQuery}
              onChangeText={setSearchQuery}
              autoFocus
              clearButtonMode="while-editing"
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity
                onPress={() => setSearchQuery('')}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <VectorIcon
                  type="Feather"
                  name="x"
                  size={wp(4)}
                  color={COLORS.textSecondary}
                />
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* Top Stats Row: Pending approvals & Overdue */}
        <ApprovalStatsSummary
          pendingCount={pendingFormattedCount}
          overdueCount={overdueFormattedCount}
          onPendingPress={() => setActiveTab('all')}
          onOverduePress={() => setActiveTab('residents')}
          containerStyle={styles.statsSummary}
        />

        {/* Horizontal Filter Tabs (All, Residents, Vendors, Permissions) */}
        <ApprovalFilterTabs
          tabs={filterTabs}
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          containerStyle={styles.filterTabs}
        />

        {/* Loading state on initial fetch */}
        {listLoading && approvalItems.length === 0 && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={COLORS.greenPrimary} />
          </View>
        )}

        {/* Section 1: RESIDENT REQUESTS */}
        {residentRequests.length > 0 && (
          <View style={styles.sectionContainer}>
            <ApprovalSectionHeader
              title="RESIDENT REQUESTS"
              onViewAllPress={() =>
                handleViewAll(
                  'residents',
                  'Resident requests',
                  residentRequests,
                )
              }
            />
            {residentRequests.map((item, index) => (
              <ApprovalRequestCard
                key={item.id}
                item={item}
                showDivider={index < residentRequests.length - 1}
                onPress={() => handleItemPress(item)}
              />
            ))}
          </View>
        )}

        {/* Section 2: VENDOR REQUESTS */}
        {vendorRequests.length > 0 && (
          <View style={styles.sectionContainer}>
            <ApprovalSectionHeader
              title="VENDOR REQUESTS"
              onViewAllPress={() =>
                handleViewAll('vendors', 'Vendor requests', vendorRequests)
              }
            />
            {vendorRequests.map((item, index) => (
              <ApprovalRequestCard
                key={item.id}
                item={item}
                showDivider={index < vendorRequests.length - 1}
                onPress={() => handleItemPress(item)}
              />
            ))}
          </View>
        )}

        {/* Section 3: LOCAL BUSINESSES */}
        {businessRequests.length > 0 && (
          <View style={styles.sectionContainer}>
            <ApprovalSectionHeader
              title="LOCAL BUSINESS"
              onViewAllPress={handleLocalBusinessesPress}
            />
            {businessRequests.map((item, index) => (
              <ApprovalRequestCard
                key={item.id}
                item={item}
                showDivider={index < businessRequests.length - 1}
                onPress={() => handleItemPress(item)}
              />
            ))}
          </View>
        )}

        {/* Empty state when search or tab filter has no results */}
        {!listLoading && filteredItems.length === 0 && (
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIconCircle}>
              <VectorIcon
                type="MaterialCommunityIcons"
                name="clipboard-check-outline"
                size={wp(10)}
                color={COLORS.greenPrimary}
              />
            </View>
            <Text style={styles.emptyTitle}>No Requests Found</Text>
            <Text style={styles.emptySubtitle}>
              There are no pending requests matching your current filter.
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

export default ApprovalScreen;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  scrollContent: {
    paddingHorizontal: wp(5),
    paddingTop: hp(1),
    paddingBottom: hp(14), // Room for bottom navigation bar
  },
  searchBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.lightGrey,
    borderRadius: wp(3),
    borderWidth: 1,
    borderColor: COLORS.inputBorder,
    paddingHorizontal: wp(3.5),
    paddingVertical: Platform.OS === 'ios' ? hp(1) : hp(0.5),
    marginTop: hp(1),
    marginBottom: hp(0.5),
  },
  searchIcon: {
    marginRight: wp(2),
  },
  searchInput: {
    flex: 1,
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.minTiny,
    color: COLORS.darkText,
    padding: 0,
  },
  statsSummary: {
    marginTop: hp(1.8),
  },
  localBusinessButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.white,
    borderRadius: wp(3.5),
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    paddingHorizontal: wp(3.5),
    paddingVertical: hp(1.3),
    marginTop: hp(1.6),
  },
  localBusinessLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: wp(2),
  },
  localBusinessIconBox: {
    width: wp(10),
    height: wp(10),
    borderRadius: wp(2.5),
    backgroundColor: COLORS.badgeGreenBg,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: wp(3),
  },
  localBusinessTextBox: {
    flex: 1,
  },
  localBusinessTitle: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
  },
  localBusinessSubtitle: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.tiny,
    color: COLORS.textSecondary,
    marginTop: hp(0.2),
  },
  filterTabs: {
    marginTop: hp(2.2),
    marginBottom: hp(1),
  },
  sectionContainer: {
    marginTop: hp(1.5),
  },
  loadingContainer: {
    paddingVertical: hp(8),
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: hp(8),
  },
  emptyIconCircle: {
    width: wp(16),
    height: wp(16),
    borderRadius: wp(8),
    backgroundColor: COLORS.badgeGreenBg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: hp(1.5),
  },
  emptyTitle: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
  },
  emptySubtitle: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: hp(0.5),
    paddingHorizontal: wp(8),
  },
});
