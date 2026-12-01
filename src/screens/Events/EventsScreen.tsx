import React, { useMemo, useState } from 'react';
import { Alert, FlatList, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import SubmitButton from '../../components/elements/SubmitButton';
import {
  EventCard,
  EventFilterTabs,
  EventHeader,
  EventItemData,
  EventSearchBar,
  EventStatus,
} from '../../components/events';
import VectorIcon from '../../components/elements/VectorIcon';
import {
  CREATE_EVENT_SCREEN,
  NOTIFICATIONS_SCREEN,
} from '../../navigations/url';
import { SCREENPARAMS } from '../../navigations/types';

const INITIAL_EVENTS: EventItemData[] = [
  {
    id: 'event-1',
    name: 'Diwali Celebration',
    dateTimeLabel: '15 Nov · 6:00 PM',
    location: 'Central Park',
    rsvpCount: 45,
    maxGuests: 100,
    rsvpOpen: true,
    status: 'upcoming',
  },
  {
    id: 'event-2',
    name: 'Independence Day Flag Hoisting',
    dateTimeLabel: '15 Aug · 8:30 AM',
    location: 'Clubhouse Lawn',
    rsvpCount: 120,
    maxGuests: 120,
    rsvpOpen: false,
    status: 'past',
  },
];

const EventSeparator = () => <View style={styles.separator} />;

const EventsScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<SCREENPARAMS>>();

  const [events, setEvents] = useState<EventItemData[]>(INITIAL_EVENTS);
  const [activeTab, setActiveTab] = useState<EventStatus>('upcoming');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredEvents = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return events.filter(item => {
      if (item.status !== activeTab) {
        return false;
      }
      if (!query) {
        return true;
      }
      return (
        item.name.toLowerCase().includes(query) ||
        item.location.toLowerCase().includes(query)
      );
    });
  }, [events, activeTab, searchQuery]);

  const handleCreateEvent = () => {
    navigation.navigate(CREATE_EVENT_SCREEN, {
      onCreateEvent: (newEvent: EventItemData) => {
        setEvents(prev => [newEvent, ...prev]);
        setActiveTab('upcoming');
      },
    });
  };

  const handleEventPress = (event: EventItemData) => {
    Alert.alert(
      event.name,
      `${event.dateTimeLabel}\nLocation: ${event.location}\nRSVPs: ${event.rsvpCount} / ${event.maxGuests}`,
    );
  };

  return (
    <View style={styles.screen}>
      <View style={styles.topContainer}>
        <EventHeader
          title="Events"
          subtitle="Green Meadows Society"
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

      <FlatList
        data={filteredEvents}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={EventSeparator}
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
            <Text style={styles.emptyTitle}>No events found</Text>
            <Text style={styles.emptySubtitle}>
              Tap + Create Event below to schedule a society event.
            </Text>
          </View>
        }
        ListFooterComponent={
          <SubmitButton
            title="+ Create Event"
            variant="outline"
            onPress={handleCreateEvent}
            containerStyle={styles.createBtnContainer}
          />
        }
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
    paddingTop: hp(0.8),
    backgroundColor: COLORS.white,
  },
  searchSpacing: {
    marginTop: hp(1),
  },
  tabsSpacing: {
    marginTop: hp(1.6),
    marginBottom: hp(1),
  },
  listContent: {
    flexGrow: 1,
    paddingHorizontal: wp(5),
    paddingBottom: hp(4),
  },
  separator: {
    height: hp(1.5),
  },
  createBtnContainer: {
    paddingTop: hp(4),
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
});
