import React from 'react';
import {
  Image,
  StyleProp,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import VectorIcon from '../elements/VectorIcon';
import { EventItemData } from './types';

export interface EventCardProps {
  event: EventItemData;
  onPress?: (event: EventItemData) => void;
  containerStyle?: StyleProp<ViewStyle>;
}

const EventCard: React.FC<EventCardProps> = ({
  event,
  onPress,
  containerStyle,
}) => {
  const ratio =
    event.maxGuests > 0
      ? Math.min(100, Math.round((event.rsvpCount / event.maxGuests) * 100))
      : 0;

  const rawStatus = (event.eventStatus || event.status || 'upcoming').toLowerCase();
  const statusLabel = rawStatus.charAt(0).toUpperCase() + rawStatus.slice(1);
  const statusStyle =
    rawStatus === 'pending'
      ? { bg: COLORS.approvalAmberBg, text: COLORS.approvalAmberText }
      : rawStatus === 'rejected' || rawStatus === 'cancelled'
        ? { bg: COLORS.badgeUrgentBg, text: COLORS.badgeUrgentText }
        : rawStatus === 'past' || rawStatus === 'completed'
          ? { bg: COLORS.lightGrey, text: COLORS.textSecondary }
          : { bg: COLORS.badgeGreenBg, text: COLORS.badgeGreenText };

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={() => onPress?.(event)}
      style={[styles.card, containerStyle]}
    >
      <View style={styles.topRow}>
        {event.imageUrl ? (
          <Image source={{ uri: event.imageUrl }} style={styles.thumbnail} />
        ) : (
          <View style={styles.thumbnailPlaceholder}>
            <VectorIcon
              type="MaterialCommunityIcons"
              name="calendar-star"
              size={wp(7)}
              color={COLORS.greenPrimary}
            />
          </View>
        )}

        <View style={styles.infoColumn}>
          <View style={styles.nameRow}>
            <Text style={styles.nameText} numberOfLines={2}>
              {event.name}
            </Text>
            <View
              style={[
                styles.statusBadge,
                { backgroundColor: statusStyle.bg },
              ]}
            >
              <Text
                style={[styles.statusBadgeText, { color: statusStyle.text }]}
              >
                {statusLabel}
              </Text>
            </View>
          </View>
          <Text style={styles.dateText}>{event.dateTimeLabel}</Text>
          {event.subtitle ? (
            <Text style={styles.subtitleText} numberOfLines={1}>
              {event.subtitle}
            </Text>
          ) : null}
          <Text style={styles.locationText}>{event.location}</Text>
        </View>
      </View>

      <View style={styles.rsvpRow}>
        <Text style={styles.rsvpCountText}>
          RSVPs: {event.rsvpCount} / {event.maxGuests}
        </Text>
        <Text
          style={[
            styles.rsvpStatusText,
            !event.rsvpOpen && styles.rsvpClosedText,
          ]}
        >
          {event.rsvpOpen ? 'RSVP open' : 'RSVP closed'}
        </Text>
      </View>

      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${ratio}%` }]} />
      </View>
    </TouchableOpacity>
  );
};

export default EventCard;

const styles = StyleSheet.create({
  card: {
    width: '100%',
    paddingVertical: hp(1.4),
    backgroundColor: COLORS.white,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  thumbnail: {
    width: wp(20),
    height: wp(20),
    borderRadius: wp(3),
    marginRight: wp(3.5),
  },
  thumbnailPlaceholder: {
    width: wp(20),
    height: wp(20),
    borderRadius: wp(3),
    marginRight: wp(3.5),
    backgroundColor: COLORS.approvalChipActiveBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoColumn: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: wp(2),
  },
  nameText: {
    flex: 1,
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
  },
  statusBadge: {
    paddingHorizontal: wp(2.5),
    paddingVertical: hp(0.35),
    borderRadius: wp(3),
  },
  statusBadgeText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.vtiny,
  },
  dateText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
    marginTop: hp(0.5),
  },
  subtitleText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.textSecondary,
    marginTop: hp(0.3),
  },
  locationText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.charcoalText,
    marginTop: hp(0.5),
  },
  rsvpRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: hp(1.6),
    marginBottom: hp(0.7),
  },
  rsvpCountText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.charcoalText,
  },
  rsvpStatusText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.badgeGreenText,
  },
  rsvpClosedText: {
    color: COLORS.textSecondary,
  },
  progressTrack: {
    width: '100%',
    height: hp(1.1),
    borderRadius: hp(0.55),
    backgroundColor: COLORS.inputBorder,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: hp(0.55),
    backgroundColor: COLORS.badgeGreenText,
  },
});
