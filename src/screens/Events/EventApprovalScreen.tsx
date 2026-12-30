import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  View,
  Platform,
} from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import InputBox from '../../components/elements/InputBox';
import SubmitButton from '../../components/elements/SubmitButton';
import VectorIcon from '../../components/elements/VectorIcon';
import { EventHeader, EventItemData } from '../../components/events';
import {
  CREATE_EVENT_SCREEN,
  EVENT_APPROVAL_SCREEN,
} from '../../navigations/url';
import { SCREENPARAMS } from '../../navigations/types';
import { useAppDispatch, useAppSelector } from '../../stores/hooks';
import {
  selectEventDetailLoading,
  selectSelectedEvent,
  selectUpdateEventLoading,
} from './Services/EventsSelectors';
import {
  clearSelectedEvent,
  fetchEventById,
  updateEvent,
} from './Services/EventsSlices';
import { mapApiEventToCardData } from './Services/EventsHelpers';
import { showToast } from '../../services/helper';

const EventApprovalScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<SCREENPARAMS>>();
  const route =
    useRoute<RouteProp<SCREENPARAMS, typeof EVENT_APPROVAL_SCREEN>>();
  const dispatch = useAppDispatch();

  const initialEvent = route.params.event;
  const selectedApiEvent = useAppSelector(selectSelectedEvent);
  const detailLoading = useAppSelector(selectEventDetailLoading);
  const updateLoading = useAppSelector(selectUpdateEventLoading);

  const [comment, setComment] = useState('');

  useEffect(() => {
    dispatch(fetchEventById(initialEvent.id));
    return () => {
      dispatch(clearSelectedEvent());
    };
  }, [dispatch, initialEvent.id]);

  const event = useMemo<EventItemData>(() => {
    if (
      selectedApiEvent &&
      String(selectedApiEvent.id) === String(initialEvent.id)
    ) {
      return {
        ...initialEvent,
        ...mapApiEventToCardData(selectedApiEvent, 'pending'),
      };
    }
    return initialEvent;
  }, [initialEvent, selectedApiEvent]);

  const isFree = event.isFree !== false && !event.feePerPerson;

  const submitStatusUpdate = async (status: 'approved' | 'rejected') => {
    try {
      const res = await dispatch(
        updateEvent({
          eventId: event.id,
          status,
          ...(comment.trim() ? { note: comment.trim() } : {}),
        }),
      ).unwrap();

      showToast({
        type: status === 'approved' ? 'success' : 'info',
        title: status === 'approved' ? 'Event approved' : 'Event rejected',
        message:
          res.message ||
          `${event.name} has been ${
            status === 'approved' ? 'approved' : 'rejected'
          }.`,
      });
      route.params?.onActionComplete?.();
      navigation.goBack();
    } catch (err: any) {
      showToast({
        type: 'error',
        title: 'Update failed',
        message: typeof err === 'string' ? err : 'Please try again.',
      });
    }
  };

  const handleApprove = () => {
    Alert.alert(
      'Approve Event',
      `Are you sure you want to approve "${event.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Approve',
          onPress: () => submitStatusUpdate('approved'),
        },
      ],
    );
  };

  const handleReject = () => {
    Alert.alert(
      'Reject Event',
      `Are you sure you want to reject "${event.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reject',
          style: 'destructive',
          onPress: () => submitStatusUpdate('rejected'),
        },
      ],
    );
  };

  return (
    <View style={styles.screen}>
      <View style={styles.headerWrapper}>
        <EventHeader
          title="Event Approval"
          onBackPress={() => navigation.goBack()}
          showEditButton
          onEditPress={() =>
            navigation.navigate(CREATE_EVENT_SCREEN, {
              eventToEdit: event,
              onUpdateEvent: () => {
                dispatch(fetchEventById(event.id));
                route.params?.onActionComplete?.();
              },
            })
          }
        />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.titleRow}>
          <Text style={styles.eventTitle}>{event.name}</Text>
          <View style={styles.pendingBadge}>
            <Text style={styles.pendingBadgeText}>Pending</Text>
          </View>
        </View>

        <Text style={styles.subtitle}>
          {event.subtitle ||
            'Review the event details below before approving or rejecting.'}
        </Text>

        {detailLoading ? (
          <View style={styles.loaderRow}>
            <ActivityIndicator size="small" color={COLORS.primary} />
            <Text style={styles.loaderText}>Refreshing event details...</Text>
          </View>
        ) : null}

        <View style={styles.detailsCard}>
          <View style={styles.detailRow}>
            <VectorIcon
              type="Feather"
              name="calendar"
              size={wp(4.4)}
              color={COLORS.greenPrimary}
            />
            <View style={styles.detailTextGroup}>
              <Text style={styles.detailLabel}>Date & Time</Text>
              <Text style={styles.detailValue}>{event.dateTimeLabel}</Text>
            </View>
          </View>

          <View style={styles.detailRow}>
            <VectorIcon
              type="Feather"
              name="map-pin"
              size={wp(4.4)}
              color={COLORS.greenPrimary}
            />
            <View style={styles.detailTextGroup}>
              <Text style={styles.detailLabel}>Venue</Text>
              <Text style={styles.detailValue}>{event.location}</Text>
            </View>
          </View>

          <View style={styles.detailRow}>
            <VectorIcon
              type="Feather"
              name="tag"
              size={wp(4.4)}
              color={COLORS.greenPrimary}
            />
            <View style={styles.detailTextGroup}>
              <Text style={styles.detailLabel}>Entry Fee</Text>
              <Text style={styles.detailValue}>
                {isFree ? 'Free Entry' : `₹${event.feePerPerson} per person`}
              </Text>
            </View>
          </View>

          <View style={styles.detailRow}>
            <VectorIcon
              type="Feather"
              name="users"
              size={wp(4.4)}
              color={COLORS.greenPrimary}
            />
            <View style={styles.detailTextGroup}>
              <Text style={styles.detailLabel}>Maximum Guests</Text>
              <Text style={styles.detailValue}>{event.maxGuests}</Text>
            </View>
          </View>

          {event.organizerName ? (
            <View style={styles.detailRow}>
              <VectorIcon
                type="Feather"
                name="user"
                size={wp(4.4)}
                color={COLORS.greenPrimary}
              />
              <View style={styles.detailTextGroup}>
                <Text style={styles.detailLabel}>Organizer</Text>
                <Text style={styles.detailValue}>
                  {event.organizerName}
                  {event.organizerRole ? ` · ${event.organizerRole}` : ''}
                </Text>
              </View>
            </View>
          ) : null}
        </View>

        {event.description ? (
          <View style={styles.descriptionCard}>
            <Text style={styles.descriptionTitle}>Description</Text>
            <Text style={styles.descriptionBody}>{event.description}</Text>
          </View>
        ) : null}

        <InputBox
          label="Review Note (optional)"
          value={comment}
          onChangeText={setComment}
          placeholder="Add a note for approval or rejection"
          multiline
          containerStyle={styles.noteInput}
        />
      </ScrollView>

      <View style={styles.footerContainer}>
        <SubmitButton
          title="Approve"
          onPress={handleApprove}
          loading={updateLoading}
          disabled={updateLoading}
          containerStyle={styles.actionBtn}
        />
        <SubmitButton
          title="Reject"
          variant="outline"
          onPress={handleReject}
          disabled={updateLoading}
          containerStyle={styles.actionBtn}
          buttonStyle={styles.rejectBtn}
          textStyle={styles.rejectBtnText}
        />
      </View>
    </View>
  );
};

export default EventApprovalScreen;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  headerWrapper: {
    paddingHorizontal: wp(5),
    paddingTop: Platform.OS === 'ios' ? hp(0.8) : 0,
    backgroundColor: COLORS.white,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: wp(5),
    paddingTop: hp(1.5),
    paddingBottom: hp(3),
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: wp(3),
  },
  eventTitle: {
    flex: 1,
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.l1,
    color: COLORS.darkText,
  },
  pendingBadge: {
    backgroundColor: COLORS.approvalAmberBg,
    paddingHorizontal: wp(3),
    paddingVertical: hp(0.45),
    borderRadius: wp(3.5),
  },
  pendingBadgeText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.approvalAmberText,
  },
  subtitle: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
    marginTop: hp(0.8),
    marginBottom: hp(2),
  },
  loaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(2),
    marginBottom: hp(1.5),
  },
  loaderText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.textSecondary,
  },
  detailsCard: {
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    borderRadius: wp(3.5),
    padding: wp(4),
    gap: hp(1.6),
    backgroundColor: COLORS.lightGrey,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: wp(3),
  },
  detailTextGroup: {
    flex: 1,
  },
  detailLabel: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.textSecondary,
  },
  detailValue: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
    marginTop: hp(0.2),
  },
  descriptionCard: {
    marginTop: hp(2),
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    borderRadius: wp(3.5),
    padding: wp(4),
    backgroundColor: COLORS.white,
  },
  descriptionTitle: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.darkText,
    marginBottom: hp(0.5),
  },
  descriptionBody: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
    lineHeight: hp(2.2),
  },
  noteInput: {
    marginTop: hp(2.4),
  },
  footerContainer: {
    flexDirection: 'row',
    gap: wp(3),
    paddingHorizontal: wp(5),
    paddingTop: hp(1.5),
    paddingBottom: hp(3),
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.cardBorder,
  },
  actionBtn: {
    flex: 1,
  },
  rejectBtn: {
    borderColor: COLORS.badgeUrgentText,
  },
  rejectBtnText: {
    color: COLORS.badgeUrgentText,
  },
});
