import React, { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Platform,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import VectorIcon from '../../components/elements/VectorIcon';
import {
  APPROVAL_TAB,
  INCIDENT_DETAIL_SCREEN,
  MAIN_TAB_NAVIGATOR,
  SOS_MONITOR_SCREEN,
  VENDOR_REQUEST_DETAIL_SCREEN,
} from '../../navigations/url';
import { SCREENPARAMS } from '../../navigations/types';
import { useAppDispatch, useAppSelector } from '../../stores/hooks';
import {
  fetchNotificationById,
  fetchNotificationCounts,
  fetchNotifications,
  markAllNotificationsAsRead,
  markNotificationAsRead,
} from './Services/NotificationsSlices';
import {
  selectNotificationCounts,
  selectNotifications,
  selectNotificationsActionLoading,
  selectNotificationsLoading,
  selectNotificationsLoadingMore,
  selectNotificationsPagination,
} from './Services/NotificationsSelectors';
import {
  NotificationApiItem,
  NotificationCategoryType,
  NotificationSection,
} from './Services/NotificationsTypes';

export type NotificationType = NotificationCategoryType;

export interface NotificationItem {
  id: string;
  section: NotificationSection;
  title: string;
  category: string;
  description: string;
  timestamp: string;
  isUnread: boolean;
  type: NotificationType;
  badge?: string;
  targetScreen?: string;
  raw: NotificationApiItem;
}

type FilterType = 'all' | 'unread' | 'emergency';

const PAGE_LIMIT = 20;

const resolveSection = (dateInput?: string): NotificationSection => {
  if (!dateInput) {
    return 'TODAY';
  }
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) {
    return 'TODAY';
  }
  const now = new Date();
  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
  );
  const startOfYesterday = new Date(startOfToday);
  startOfYesterday.setDate(startOfYesterday.getDate() - 1);

  if (date >= startOfToday) {
    return 'TODAY';
  }
  if (date >= startOfYesterday) {
    return 'YESTERDAY';
  }
  return 'EARLIER';
};

const formatTimestamp = (dateInput?: string): string => {
  if (!dateInput) {
    return '';
  }
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) {
    return dateInput;
  }
  return date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
};

const resolveNotificationType = (
  item: NotificationApiItem,
): NotificationType => {
  const rawType = String(
    item.type ?? item.data?.type ?? item.category ?? '',
  ).toLowerCase();

  if (
    rawType.includes('sos') ||
    rawType.includes('emergency') ||
    rawType.includes('alert')
  ) {
    return 'emergency';
  }
  if (
    rawType.includes('request') ||
    rawType.includes('approval') ||
    rawType.includes('vendor') ||
    rawType.includes('resident')
  ) {
    return 'request';
  }
  return 'general';
};

const mapApiNotification = (item: NotificationApiItem): NotificationItem => {
  const id = String(item.id ?? item._id ?? '');
  const type = resolveNotificationType(item);
  const createdAt = item.createdAt ?? item.created_at ?? item.timestamp;
  const isRead = Boolean(item.isRead ?? item.is_read ?? item.read);
  const rawCategory = item.category ?? item.type ?? item.data?.type;
  const categoryLabel = rawCategory
    ? String(rawCategory)
        .replace(/_/g, ' ')
        .replace(/\b\w/g, char => char.toUpperCase())
    : type === 'emergency'
    ? 'Emergency alert'
    : type === 'request'
    ? 'Request'
    : 'General';

  return {
    id,
    section: resolveSection(createdAt),
    title: item.title || item.subject || 'Notification',
    category: categoryLabel,
    description: item.body || item.message || item.description || '',
    timestamp: formatTimestamp(createdAt),
    isUnread: !isRead,
    type,
    badge:
      item.badge ||
      (type === 'emergency' &&
      String(item.priority ?? '').toLowerCase() !== 'low'
        ? 'Urgent'
        : undefined),
    targetScreen:
      item.targetScreen || item.screen || item.data?.screen || undefined,
    raw: item,
  };
};

const NotificationsScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<SCREENPARAMS>>();
  const dispatch = useAppDispatch();

  const apiItems = useAppSelector(selectNotifications);
  const pagination = useAppSelector(selectNotificationsPagination);
  const counts = useAppSelector(selectNotificationCounts);
  const listLoading = useAppSelector(selectNotificationsLoading);
  const loadingMore = useAppSelector(selectNotificationsLoadingMore);
  const actionLoading = useAppSelector(selectNotificationsActionLoading);

  const [activeFilter, setActiveFilter] = useState<FilterType>('all');
  const [refreshing, setRefreshing] = useState(false);

  const loadNotifications = useCallback(() => {
    dispatch(fetchNotifications({ page: 1, limit: PAGE_LIMIT }));
    dispatch(fetchNotificationCounts());
  }, [dispatch]);

  useFocusEffect(
    useCallback(() => {
      loadNotifications();
    }, [loadNotifications]),
  );

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await Promise.all([
        dispatch(fetchNotifications({ page: 1, limit: PAGE_LIMIT })),
        dispatch(fetchNotificationCounts()),
      ]);
    } finally {
      setRefreshing(false);
    }
  }, [dispatch]);

  const handleLoadMore = useCallback(() => {
    if (listLoading || loadingMore || !pagination) {
      return;
    }
    if (pagination.page >= pagination.totalPages) {
      return;
    }
    dispatch(
      fetchNotifications({
        page: pagination.page + 1,
        limit: pagination.limit || PAGE_LIMIT,
        append: true,
      }),
    );
  }, [dispatch, listLoading, loadingMore, pagination]);

  const handleScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const { layoutMeasurement, contentOffset, contentSize } =
        event.nativeEvent;
      if (
        layoutMeasurement.height + contentOffset.y >=
        contentSize.height - 120
      ) {
        handleLoadMore();
      }
    },
    [handleLoadMore],
  );

  const notifications = useMemo(
    () => apiItems.map(mapApiNotification),
    [apiItems],
  );

  const unreadCount = useMemo(() => {
    if (counts.unread > 0 || (counts.total > 0 && notifications.length > 0)) {
      return counts.unread;
    }
    return notifications.filter(n => n.isUnread).length;
  }, [counts.total, counts.unread, notifications]);

  const emergencyCount = useMemo(() => {
    if (counts.emergency !== undefined) {
      return counts.emergency;
    }
    return notifications.filter(n => n.type === 'emergency').length;
  }, [counts.emergency, notifications]);

  const totalCount = useMemo(() => {
    if (counts.total > 0) {
      return counts.total;
    }
    return pagination?.total ?? notifications.length;
  }, [counts.total, notifications.length, pagination?.total]);

  const filteredNotifications = useMemo(() => {
    switch (activeFilter) {
      case 'unread':
        return notifications.filter(n => n.isUnread);
      case 'emergency':
        return notifications.filter(n => n.type === 'emergency');
      case 'all':
      default:
        return notifications;
    }
  }, [activeFilter, notifications]);

  const handleMarkAllAsRead = async () => {
    if (actionLoading || unreadCount === 0) {
      return;
    }
    await dispatch(markAllNotificationsAsRead());
    dispatch(fetchNotificationCounts());
  };

  const navigateFromNotification = (
    item: NotificationItem,
    detail?: NotificationApiItem,
  ) => {
    const merged = { ...(item.raw ?? {}), ...(detail ?? {}) };
    const data = (merged.data ?? {}) as Record<string, any>;
    const rawType = String(
      merged.type ?? data.type ?? item.type ?? '',
    ).toLowerCase();
    const rawDeepLink = String(
      merged.deepLink ??
        merged.deeplink ??
        data.deepLink ??
        data.deeplink ??
        '',
    );

    const sosId = data.sosId ?? merged.sosId;
    if (
      item.targetScreen === SOS_MONITOR_SCREEN ||
      rawType.includes('sos') ||
      sosId !== undefined
    ) {
      navigation.navigate(
        SOS_MONITOR_SCREEN,
        sosId !== undefined ? { alertId: sosId } : undefined,
      );
      return;
    }

    const vendorMatch = rawDeepLink.match(
      /(?:vendor-request|VendorRequestDetailScreen)\/([^/?#]+)/i,
    );
    const merchantId =
      vendorMatch?.[1] ??
      data.merchantId ??
      merged.merchantId ??
      data.vendorId ??
      merged.vendorId;

    if (
      item.targetScreen === VENDOR_REQUEST_DETAIL_SCREEN ||
      rawType.includes('vendor') ||
      merchantId !== undefined
    ) {
      if (merchantId !== undefined) {
        navigation.navigate(VENDOR_REQUEST_DETAIL_SCREEN, {
          merchantId,
          item: {
            id: `vendor-${merchantId}`,
            merchantId,
          } as any,
        });
        return;
      }
    }

    const incidentMatch = rawDeepLink.match(
      /(?:incident|IncidentDetailScreen)\/([^/?#]+)/i,
    );
    const incidentId =
      incidentMatch?.[1] ?? data.incidentId ?? merged.incidentId;

    if (
      item.targetScreen === INCIDENT_DETAIL_SCREEN ||
      rawType.includes('incident') ||
      incidentId !== undefined
    ) {
      if (incidentId !== undefined) {
        navigation.navigate(INCIDENT_DETAIL_SCREEN, {
          incidentId,
        });
        return;
      }
    }

    if (item.targetScreen === APPROVAL_TAB || item.type === 'request') {
      navigation.navigate(MAIN_TAB_NAVIGATOR, {
        screen: APPROVAL_TAB,
      } as any);
      return;
    }

    if (item.targetScreen) {
      navigation.navigate(item.targetScreen as any);
    }
  };

  const handleNotificationPress = async (item: NotificationItem) => {
    if (item.isUnread && item.id) {
      dispatch(markNotificationAsRead(item.id));
    }

    let detail: NotificationApiItem | undefined;
    if (item.id) {
      const res = await dispatch(fetchNotificationById(item.id));
      if (fetchNotificationById.fulfilled.match(res)) {
        detail = res.payload;
      }
    }

    navigateFromNotification(item, detail);
  };

  const todayItems = filteredNotifications.filter(n => n.section === 'TODAY');
  const yesterdayItems = filteredNotifications.filter(
    n => n.section === 'YESTERDAY',
  );
  const earlierItems = filteredNotifications.filter(
    n => n.section === 'EARLIER',
  );

  const renderNotificationCard = (
    item: NotificationItem,
    isLastInSection: boolean,
  ) => {
    return (
      <View key={item.id}>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => handleNotificationPress(item)}
          style={[
            styles.cardContainer,
            item.isUnread && styles.cardContainerUnread,
          ]}
        >
          {/* Top header row: Left rounded icon box + Right title/badge */}
          <View style={styles.cardTopRow}>
            {/* Rounded square avatar / icon box */}
            <View style={styles.iconBox}>
              {item.type === 'emergency' ? (
                <VectorIcon
                  type="MaterialIcons"
                  name="warning-amber"
                  size={wp(5)}
                  color={COLORS.sosRed}
                />
              ) : (
                <VectorIcon
                  type="Feather"
                  name={item.type === 'request' ? 'user-check' : 'bell'}
                  size={wp(4.6)}
                  color={COLORS.greenPrimary}
                />
              )}
            </View>

            <View style={styles.cardHeaderInfo}>
              <View style={styles.cardTitleRow}>
                <Text style={styles.cardTitle} numberOfLines={1}>
                  {item.title}
                </Text>
                {item.badge && (
                  <View style={styles.urgentBadge}>
                    <Text style={styles.urgentBadgeText}>{item.badge}</Text>
                  </View>
                )}
              </View>
              <Text style={styles.cardCategory}>{item.category}</Text>
            </View>
          </View>

          {/* Description */}
          {Boolean(item.description) && (
            <Text style={styles.cardDescription}>{item.description}</Text>
          )}

          {/* Timestamp and unread status */}
          <Text style={styles.cardFooter}>
            {item.timestamp}
            {item.isUnread ? ' · Unread' : ''}
          </Text>
        </TouchableOpacity>

        {/* Dashed separator between notifications */}
        {!isLastInSection && <View style={styles.dashedDivider} />}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar
        barStyle="dark-content"
        {...(Platform.OS === 'android'
          ? { backgroundColor: COLORS.white }
          : {})}
      />

      {/* Header bar: '< Notifications' on left, 'Mark all as read' on right */}
      <View style={styles.header}>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => navigation.goBack()}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          style={styles.headerLeft}
        >
          <VectorIcon
            type="Feather"
            name="chevron-left"
            size={wp(5.5)}
            color={COLORS.darkText}
          />
          <Text style={styles.headerTitle}>Notifications</Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.7}
          onPress={handleMarkAllAsRead}
          disabled={actionLoading || unreadCount === 0}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Text
            style={[
              styles.markAllText,
              (actionLoading || unreadCount === 0) && styles.markAllDisabled,
            ]}
          >
            Mark all as read
          </Text>
        </TouchableOpacity>
      </View>

      {/* Filter Chips Bar */}
      <View style={styles.filterBar}>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => setActiveFilter('all')}
          style={[
            styles.filterChip,
            activeFilter === 'all'
              ? styles.filterChipActive
              : styles.filterChipInactive,
          ]}
        >
          <Text
            style={[
              styles.filterChipText,
              activeFilter === 'all'
                ? styles.filterChipTextActive
                : styles.filterChipTextInactive,
            ]}
          >
            All ({totalCount})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => setActiveFilter('unread')}
          style={[
            styles.filterChip,
            activeFilter === 'unread'
              ? styles.filterChipActive
              : styles.filterChipInactive,
          ]}
        >
          <Text
            style={[
              styles.filterChipText,
              activeFilter === 'unread'
                ? styles.filterChipTextActive
                : styles.filterChipTextInactive,
            ]}
          >
            Unread ({unreadCount})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => setActiveFilter('emergency')}
          style={[
            styles.filterChip,
            activeFilter === 'emergency'
              ? styles.filterChipActive
              : styles.filterChipInactive,
          ]}
        >
          <Text
            style={[
              styles.filterChipText,
              activeFilter === 'emergency'
                ? styles.filterChipTextActive
                : styles.filterChipTextInactive,
            ]}
          >
            Emergency ({emergencyCount})
          </Text>
        </TouchableOpacity>
      </View>

      {/* Notification Lists by Section */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[COLORS.greenPrimary]}
            tintColor={COLORS.greenPrimary}
          />
        }
      >
        {listLoading && notifications.length === 0 ? (
          <View style={styles.emptyContainer}>
            <ActivityIndicator size="large" color={COLORS.greenPrimary} />
          </View>
        ) : (
          <>
            {todayItems.length > 0 && (
              <View style={styles.sectionContainer}>
                <Text style={styles.sectionHeader}>TODAY</Text>
                {todayItems.map((item, index) =>
                  renderNotificationCard(item, index === todayItems.length - 1),
                )}
              </View>
            )}

            {yesterdayItems.length > 0 && (
              <View style={styles.sectionContainer}>
                <Text style={styles.sectionHeader}>YESTERDAY</Text>
                {yesterdayItems.map((item, index) =>
                  renderNotificationCard(
                    item,
                    index === yesterdayItems.length - 1,
                  ),
                )}
              </View>
            )}

            {earlierItems.length > 0 && (
              <View style={styles.sectionContainer}>
                <Text style={styles.sectionHeader}>EARLIER</Text>
                {earlierItems.map((item, index) =>
                  renderNotificationCard(
                    item,
                    index === earlierItems.length - 1,
                  ),
                )}
              </View>
            )}

            {filteredNotifications.length === 0 && (
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>
                  No notifications in this filter
                </Text>
              </View>
            )}

            {loadingMore && (
              <View style={styles.loadingMoreContainer}>
                <ActivityIndicator size="small" color={COLORS.greenPrimary} />
              </View>
            )}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

export default NotificationsScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: wp(5),
    paddingTop: Platform.OS === 'ios' ? hp(1) : 0,
    paddingBottom: hp(1.5),
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerTitle: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.tiny,
    color: COLORS.darkText,
    marginLeft: wp(1.5),
  },
  markAllText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
    textDecorationLine: 'underline',
  },
  markAllDisabled: {
    opacity: 0.45,
  },
  filterBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: wp(5),
    paddingVertical: hp(1),
    gap: wp(2.5),
  },
  filterChip: {
    paddingHorizontal: wp(3.5),
    paddingVertical: hp(0.55),
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterChipActive: {
    backgroundColor: COLORS.badgeGreenBg,
    borderWidth: 1,
    borderColor: '#C6E7D2',
  },
  filterChipInactive: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.inputBorder,
  },
  filterChipText: {
    fontSize: FONTSIZE.xsmall,
  },
  filterChipTextActive: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    color: COLORS.greenPrimary,
  },
  filterChipTextInactive: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    color: COLORS.textSecondary,
  },
  scrollContent: {
    paddingHorizontal: wp(5),
    paddingBottom: hp(4),
  },
  sectionContainer: {
    marginTop: hp(2),
  },
  sectionHeader: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.darkText,
    letterSpacing: 0.8,
    marginTop: hp(1),
    marginBottom: hp(1.8),
  },
  cardContainer: {
    paddingVertical: hp(0.5),
  },
  cardContainerUnread: {
    backgroundColor: COLORS.badgeGreenBg,
    borderRadius: 12,
    paddingHorizontal: wp(3),
    paddingVertical: hp(1),
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: hp(0.8),
  },
  iconBox: {
    width: wp(10.5),
    height: wp(10.5),
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.inputBorder,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardHeaderInfo: {
    flex: 1,
    marginLeft: wp(3),
    justifyContent: 'center',
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardTitle: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.tiny,
    color: COLORS.darkText,
    flex: 1,
    marginRight: wp(2),
  },
  urgentBadge: {
    backgroundColor: COLORS.badgeUrgentBg,
    paddingHorizontal: wp(2),
    paddingVertical: hp(0.2),
    borderRadius: 10,
  },
  urgentBadgeText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.vtiny,
    color: COLORS.badgeUrgentText,
  },
  cardCategory: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
    marginTop: hp(0.2),
  },
  cardDescription: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
    lineHeight: 15,
    marginBottom: hp(0.6),
  },
  cardFooter: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.darkText,
  },
  dashedDivider: {
    borderBottomWidth: 1,
    borderStyle: 'dashed',
    borderColor: COLORS.inputBorder,
    marginVertical: hp(1.8),
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: hp(8),
  },
  emptyText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.textSecondary,
  },
  loadingMoreContainer: {
    paddingVertical: hp(2),
    alignItems: 'center',
  },
});
