import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import CustomDropdown, {
  DropdownItem,
} from '../../components/elements/CustomDropdown';
import InputBox from '../../components/elements/InputBox';
import SubmitButton from '../../components/elements/SubmitButton';
import { EventHeader, EventItemData } from '../../components/events';
import VectorIcon from '../../components/elements/VectorIcon';
import { CREATE_EVENT_SCREEN } from '../../navigations/url';
import { SCREENPARAMS } from '../../navigations/types';

const START_DATE_OPTIONS: DropdownItem[] = [
  { id: '20 Nov · 6:00 PM', name: '20 Nov · 6:00 PM' },
  { id: '25 Nov · 5:30 PM', name: '25 Nov · 5:30 PM' },
  { id: '01 Dec · 7:00 PM', name: '01 Dec · 7:00 PM' },
];

const END_DATE_OPTIONS: DropdownItem[] = [
  { id: '20 Nov · 10:00 PM', name: '20 Nov · 10:00 PM' },
  { id: '25 Nov · 9:30 PM', name: '25 Nov · 9:30 PM' },
  { id: '01 Dec · 10:30 PM', name: '01 Dec · 10:30 PM' },
];

const CreateEventScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<SCREENPARAMS>>();
  const route = useRoute<RouteProp<SCREENPARAMS, typeof CREATE_EVENT_SCREEN>>();

  const [eventName, setEventName] = useState('');
  const [startDateTime, setStartDateTime] = useState<string | null>(null);
  const [endDateTime, setEndDateTime] = useState<string | null>(null);
  const [maxGuests, setMaxGuests] = useState('');
  const [feePerPerson, setFeePerPerson] = useState('');

  const handlePublish = () => {
    if (!eventName.trim()) {
      Alert.alert('Missing event name', 'Please enter an event name.');
      return;
    }
    if (!startDateTime) {
      Alert.alert(
        'Missing start date',
        'Please select a start date and time.',
      );
      return;
    }
    if (!endDateTime) {
      Alert.alert('Missing end date', 'Please select an end date and time.');
      return;
    }

    const parsedMax = parseInt(maxGuests, 10);
    const newEvent: EventItemData = {
      id: `event-${Date.now()}`,
      name: eventName.trim(),
      dateTimeLabel: startDateTime,
      location: 'Society Clubhouse',
      rsvpCount: 0,
      maxGuests: Number.isFinite(parsedMax) && parsedMax > 0 ? parsedMax : 100,
      rsvpOpen: true,
      feePerPerson: feePerPerson.trim() || undefined,
      status: 'upcoming',
    };

    route.params?.onCreateEvent?.(newEvent);
    Alert.alert('Event published', 'Your event has been published.', [
      { text: 'OK', onPress: () => navigation.goBack() },
    ]);
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.headerWrapper}>
        <EventHeader
          title="Create Event"
          onBackPress={() => navigation.goBack()}
        />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <InputBox
          label="Event name"
          required
          value={eventName}
          onChangeText={setEventName}
          placeholder="Enter event name"
          containerStyle={styles.fieldSpacing}
        />

        <CustomDropdown
          label="Starts Date and time"
          required
          data={START_DATE_OPTIONS}
          value={startDateTime}
          onChange={setStartDateTime}
          placeholder="Select start date and time"
          rightIcon={
            <VectorIcon
              type="Feather"
              name="calendar"
              size={wp(4.8)}
              color={COLORS.darkText}
            />
          }
        />

        <CustomDropdown
          label="End Date and time"
          required
          data={END_DATE_OPTIONS}
          value={endDateTime}
          onChange={setEndDateTime}
          placeholder="Select end date and time"
          rightIcon={
            <VectorIcon
              type="Feather"
              name="calendar"
              size={wp(4.8)}
              color={COLORS.darkText}
            />
          }
        />

        <Text style={styles.helperCaption}>
          Allow residents to register their attendance.
        </Text>

        <InputBox
          label="Maximum guests"
          value={maxGuests}
          onChangeText={setMaxGuests}
          placeholder="Enter maximum number of guests"
          keyboardType="number-pad"
          containerStyle={styles.fieldSpacing}
        />

        <InputBox
          label="Fee per person (optional)"
          value={feePerPerson}
          onChangeText={setFeePerPerson}
          placeholder="₹ Enter amount"
          keyboardType="numeric"
          containerStyle={styles.fieldSpacing}
        />

        <SubmitButton
          title="Publish"
          onPress={handlePublish}
          containerStyle={styles.publishBtnContainer}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default CreateEventScreen;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  headerWrapper: {
    paddingHorizontal: wp(5),
    paddingTop: hp(0.8),
    backgroundColor: COLORS.white,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: wp(5),
    paddingTop: hp(1),
    paddingBottom: hp(4),
  },
  fieldSpacing: {
    marginBottom: hp(2),
  },
  helperCaption: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.textSecondary,
    marginTop: hp(2.5),
    marginBottom: hp(1.6),
  },
  publishBtnContainer: {
    paddingTop: hp(1.5),
  },
});
