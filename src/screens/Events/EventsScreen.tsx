import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import SubmitButton from '../../components/elements/SubmitButton';
import {
  EventCard,
  EventDetailModal,
  EventFilterTabs,
  EventHeader,
  EventItemData,
  EventSearchBar,
  EventStatus,
} from '../../components/events';
import VectorIcon from '../../components/elements/VectorIcon';
import {
  CREATE_EVENT_SCREEN,
  EVENT_APPROVAL_SCREEN,
  NOTIFICATIONS_SCREEN,
} from '../../navigations/url';
import { SCREENPARAMS } from '../../navigations/types';
import { useAppDispatch, useAppSelector } from '../../stores/hooks';
import {
  selectEventDetailLoading,
  selectEventsError,
  selectEventsList,
  selectEventsLoading,
  selectEventsLoadingMore,
  selectEventsPagination,
  selectEventsRefreshing,
  selectSelectedEvent,
} from './Services/EventsSelectors';
import {
  clearSelectedEvent,
  fetchEventById,
  fetchEvents,
} from './Services/EventsSlices';
import { mapApiEventToCardData } from './Services/EventsHelpers';

const EventSeparator = () => <View style={styles.separator} />;

const EventsScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<SCREENPARAMS>>();
  const dispatch = useAppDispatch();

  const apiEvents = useAppSelector(selectEventsList);
  const loading = useAppSelector(selectEventsLoading);
  const refreshing = useAppSelector(selectEventsRefreshing);
  const loadingMore = useAppSelector(selectEventsLoadingMore);
  const error = useAppSelector(selectEventsError);
  const pagination = useAppSelector(selectEventsPagination);
  const selectedApiEvent = useAppSelector(selectSelectedEvent);
  const detailLoading = useAppSelector(selectEventDetailLoading);

  const dashboardHeader = useAppSelector(
    state => state.homeScreen.dashboard?.header,
  );

  const [activeTab, setActiveTab] = useState<EventStatus>('upcoming');
  const [searchQuery, setSearchQuery] = useState('');
  const [modalEvent, setModalEvent] = useState<EventItemData | null>(null);

  useEffect(() => {
    dispatch(fetchEvents({ filter: activeTab, page: 1, limit: 10 }));
  }, [dispatch, activeTab]);

  const events = useMemo<EventItemData[]>(() => {
    return apiEvents.map(item => mapApiEventToCardData(item, activeTab));
  }, [apiEvents, activeTab]);

  const filteredEvents = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) {
      return events;
    }
    return events.filter(
      item =>
        item.name.toLowerCase().includes(query) ||
        item.location.toLowerCase().includes(query),
    );
  }, [events, searchQuery]);

  const activeModalEvent = useMemo<EventItemData | null>(() => {
    if (!modalEvent) {
      return null;
    }
    if (
      selectedApiEvent &&
      String(selectedApiEvent.id) === String(modalEvent.id)
    ) {
      const mapped = mapApiEventToCardData(selectedApiEvent, activeTab);
      return {
        ...modalEvent,
        ...mapped,
      };
    }
    return modalEvent;
  }, [modalEvent, selectedApiEvent, activeTab]);

  const handleRefresh = () => {
    dispatch(
      fetchEvents({ filter: activeTab, page: 1, limit: 10, isRefresh: true }),
    );
  };

  const handleLoadMore = () => {
    if (
      loading ||
      refreshing ||
      loadingMore ||
      !pagination ||
      pagination.page >= pagination.totalPages
    ) {
      return;
    }
    dispatch(
      fetchEvents({
        filter: activeTab,
        page: pagination.page + 1,
        limit: pagination.limit,
      }),
    );
  };

  const handleCreateEvent = () => {
    navigation.navigate(CREATE_EVENT_SCREEN, {
      onCreateEvent: () => {
        if (activeTab === 'upcoming') {
          dispatch(
            fetchEvents({
              filter: 'upcoming',
              page: 1,
              limit: 10,
              isRefresh: true,
            }),
          );
        } else {
          setActiveTab('upcoming');
        }
      },
    });
  };

  const handleEventPress = (event: EventItemData) => {
    const currentStatus = (event.eventStatus || event.status || '').toLowerCase();
    if (currentStatus === 'pending') {
      navigation.navigate(EVENT_APPROVAL_SCREEN, {
        event,
        onActionComplete: handleRefresh,
      });
      return;
    }
    setModalEvent(event);
    dispatch(fetchEventById(event.id));
  };

  const handleCloseModal = () => {
    setModalEvent(null);
    dispatch(clearSelectedEvent());
  };

  const handleEditFromModal = (event: EventItemData) => {
    handleCloseModal();
    navigation.navigate(CREATE_EVENT_SCREEN, {
      eventToEdit: event,
      onUpdateEvent: handleRefresh,
    });
  };

  return (
    <View style={styles.screen}>
      <View style={styles.topContainer}>
        <EventHeader
          title="Events"
          subtitle={dashboardHeader?.subtitle || 'Green Meadows Society'}
          onBackPress={() => navigation.goBack()}
          showNotificationButton
          onNotificationPress={() => navigation.navigate(NOTIFICATIONS_SCREEN)}
        />

        <EventSearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          containerStyle={styles.searchSpacing}
        />

        <EventFilterTabs
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          containerStyle={styles.tabsSpacing}
        />
      </View>

      {loading && events.length === 0 ? (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : (
        <FlatList
          data={filteredEvents}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ItemSeparatorComponent={EventSeparator}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={[COLORS.primary]}
              tintColor={COLORS.primary}
            />
          }
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.4}
          renderItem={({ item }) => (
            <EventCard event={item} onPress={handleEventPress} />
          )}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <VectorIcon
                type="MaterialCommunityIcons"
                name="calendar-star"
                size={wp(9)}
                color={COLORS.mutedText}
              />
              <Text style={styles.emptyTitle}>
                {error ? 'Unable to load events' : 'No events found'}
              </Text>
              <Text style={styles.emptySubtitle}>
                {error
                  ? error
                  : 'Tap + Create Event below to schedule a society event.'}
              </Text>
              {error ? (
                <SubmitButton
                  title="Retry"
                  variant="outline"
                  onPress={handleRefresh}
                  containerStyle={styles.retryBtnContainer}
                  buttonStyle={styles.retryBtn}
                />
              ) : null}
            </View>
          }
          ListFooterComponent={
            loadingMore ? (
              <View style={styles.footerLoader}>
                <ActivityIndicator size="small" color={COLORS.primary} />
              </View>
            ) : undefined
          }
        />
      )}

      <View style={styles.footerContainer}>
        <SubmitButton
          title="+ Create Event"
          variant="outline"
          onPress={handleCreateEvent}
        />
      </View>

      <EventDetailModal
        visible={Boolean(activeModalEvent)}
        event={activeModalEvent}
        detailLoading={detailLoading}
        onClose={handleCloseModal}
        onEdit={handleEditFromModal}
      />
    </View>
  );
};

export default EventsScreen;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  topContainer: {
    paddingHorizontal: wp(5),
    backgroundColor: COLORS.white,
  },
  searchSpacing: {
    marginTop: hp(1),
  },
  tabsSpacing: {
    marginTop: hp(1.6),
    marginBottom: hp(1),
  },
  loaderContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listContent: {
    flexGrow: 1,
    paddingHorizontal: wp(5),
    paddingBottom: hp(2),
  },
  separator: {
    height: hp(1.5),
  },
  footerLoader: {
    paddingVertical: hp(1.5),
    alignItems: 'center',
  },
  footerContainer: {
    paddingHorizontal: wp(5),
    paddingTop: hp(1.5),
    paddingBottom: hp(3),
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.cardBorder,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: hp(8),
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
  retryBtnContainer: {
    marginTop: hp(2),
    width: wp(36),
  },
  retryBtn: {
    height: hp(4.8),
  },
});
