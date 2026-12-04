import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  StyleSheet,
  View,
  ScrollView,
  StatusBar,
  Platform,
  TextInput,
  TouchableOpacity,
  Text,
  RefreshControl,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import {
  ApprovalHeader,
  ApprovalStatsSummary,
  ApprovalFilterTabs,
  ApprovalSectionHeader,
  ApprovalRequestCard,
  ApprovalItemData,
  BadgeVariant,
  FilterTabItem,
} from '../../components/approvals';
import VectorIcon from '../../components/elements/VectorIcon';
import {
  NOTIFICATIONS_SCREEN,
  RESIDENT_REQUEST_DETAIL_SCREEN,
  VENDOR_REQUEST_DETAIL_SCREEN,
  PERMISSION_REQUEST_DETAIL_SCREEN,
  BOOKING_APPROVAL_DETAIL_SCREEN,
} from '../../navigations/url';
import { useAppDispatch, useAppSelector } from '../../stores/hooks';
import { fetchApprovals } from './Services/Approvals.slices';
import {
  selectApprovalRequests,
  selectApprovalsCounts,
  selectApprovalsLoading,
} from './Services/Approvals.selectors';
import { ApprovalApiRequest } from './Services/Approvals.types';

const mapSourceModuleToCategory = (
  sourceModule: string,
): ApprovalItemData['category'] => {
  const normalized = sourceModule.trim().toLowerCase();
  if (normalized === 'resident' || normalized === 'residents') {
    return 'residents';
  }
  if (normalized === 'vendor' || normalized === 'vendors') {
    return 'vendors';
  }
  return 'permissions';
};

const mapStatusToBadge = (
  status: string,
): { label: string; variant: BadgeVariant } => {
  const normalized = status.trim().toLowerCase();
  if (normalized === 'approved') {
    return { label: 'Approved', variant: 'success' };
  }
  if (normalized === 'rejected') {
    return { label: 'Rejected', variant: 'urgent' };
  }
  if (normalized === 'info_requested' || normalized === 'inforequested') {
    return { label: 'Info Requested', variant: 'warning' };
  }
  return { label: 'Pending', variant: 'pending' };
};

const formatSubmittedDate = (isoDate?: string | null): string | undefined => {
  if (!isoDate) {
    return undefined;
  }
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return undefined;
  }
  const day = date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
  });
  const time = date.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
  return `Submitted ${day} · ${time}`;
};

const mapApiRequestToItem = (req: ApprovalApiRequest): ApprovalItemData => {
  const category = mapSourceModuleToCategory(req.sourceModule || '');
  const { label, variant } = mapStatusToBadge(req.status || 'pending');
  const moduleLabel = req.sourceModule
    ? req.sourceModule.charAt(0).toUpperCase() + req.sourceModule.slice(1)
    : 'Request';

  return {
    id: String(req.id),
    category,
    title: req.title,
    subtitle: `${moduleLabel} · ID #${req.sourceRecordId}`,
    badgeLabel: label,
    badgeVariant: variant,
    detailText: req.message,
    showDetailBullet: category !== 'permissions',
    submittedText: formatSubmittedDate(req.createdAt),
  };
};

const ApprovalScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const dispatch = useAppDispatch();

  const loading = useAppSelector(selectApprovalsLoading);
  const apiRequests = useAppSelector(selectApprovalRequests);
  const counts = useAppSelector(selectApprovalsCounts);

  const [activeTab, setActiveTab] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isSearchVisible, setIsSearchVisible] = useState<boolean>(false);

  useEffect(() => {
    dispatch(fetchApprovals(undefined));
  }, [dispatch]);

  const handleRefresh = useCallback(() => {
    dispatch(fetchApprovals(undefined));
  }, [dispatch]);

  const approvalItems = useMemo(
    () => apiRequests.map(mapApiRequestToItem),
    [apiRequests],
  );

  // Dynamic filter tab items with live counts
  const filterTabs: FilterTabItem[] = useMemo(() => {
    const residentCount = approvalItems.filter(
      item => item.category === 'residents',
    ).length;
    const vendorCount = approvalItems.filter(
      item => item.category === 'vendors',
    ).length;
    const permissionCount = approvalItems.filter(
      item => item.category === 'permissions',
    ).length;
    const totalCount = approvalItems.length;

    return [
      { id: 'all', label: 'All', count: totalCount },
      { id: 'residents', label: 'Residents', count: residentCount },
      { id: 'vendors', label: 'Vendors', count: vendorCount },
      { id: 'permissions', label: 'Permissions', count: permissionCount },
    ];
  }, [approvalItems]);

  const overdueCount = useMemo(() => {
    const now = Date.now();
    return apiRequests.filter(
      req =>
        req.status?.toLowerCase() === 'pending' &&
        req.dueAt &&
        new Date(req.dueAt).getTime() < now,
    ).length;
  }, [apiRequests]);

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
          (item.detailText && item.detailText.toLowerCase().includes(q)),
      );
    }

    return items;
  }, [activeTab, approvalItems, searchQuery]);

  // Separate filtered items into sections
  const residentRequests = useMemo(
    () => filteredItems.filter(item => item.category === 'residents'),
    [filteredItems],
  );

  const permissionRequests = useMemo(
    () => filteredItems.filter(item => item.category === 'permissions'),
    [filteredItems],
  );

  const vendorRequests = useMemo(
    () => filteredItems.filter(item => item.category === 'vendors'),
    [filteredItems],
  );

  const handleNotificationPress = () => {
    navigation.navigate(NOTIFICATIONS_SCREEN);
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
          <RefreshControl refreshing={loading} onRefresh={handleRefresh} />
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
          pendingCount={String(counts?.pending ?? 0).padStart(2, '0')}
          overdueCount={String(overdueCount).padStart(2, '0')}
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

        {/* Section 1: RESIDENT REQUESTS */}
        {residentRequests.length > 0 && (
          <View style={styles.sectionContainer}>
            <ApprovalSectionHeader title="RESIDENT REQUESTS" />
            {residentRequests.map((item, index) => (
              <ApprovalRequestCard
                key={item.id}
                item={item}
                showDivider={
                  index < residentRequests.length - 1 ||
                  permissionRequests.length > 0 ||
                  vendorRequests.length > 0
                }
                onPress={() => handleItemPress(item)}
              />
            ))}
          </View>
        )}

        {/* Section 2: PERMISSION */}
        {permissionRequests.length > 0 && (
          <View style={styles.sectionContainer}>
            <ApprovalSectionHeader title="PERMISSION" />
            {permissionRequests.map((item, index) => (
              <ApprovalRequestCard
                key={item.id}
                item={item}
                showDivider={
                  index < permissionRequests.length - 1 ||
                  vendorRequests.length > 0
                }
                onPress={() => handleItemPress(item)}
              />
            ))}
          </View>
        )}

        {/* Section 3: VENDOR REQUESTS */}
        {vendorRequests.length > 0 && (
          <View style={styles.sectionContainer}>
            <ApprovalSectionHeader title="VENDOR REQUESTS" />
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

        {/* Empty state when search or tab filter has no results */}
        {filteredItems.length === 0 && (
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
  filterTabs: {
    marginTop: hp(2.2),
    marginBottom: hp(1),
  },
  sectionContainer: {
    marginTop: hp(1.5),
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
