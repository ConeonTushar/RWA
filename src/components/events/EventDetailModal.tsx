import React from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import SubmitButton from '../elements/SubmitButton';
import VectorIcon from '../elements/VectorIcon';
import { EventItemData } from './types';

export interface EventDetailModalProps {
  visible: boolean;
  event: EventItemData | null;
  detailLoading?: boolean;
  onClose: () => void;
  onEdit?: (event: EventItemData) => void;
}

const EventDetailModal: React.FC<EventDetailModalProps> = ({
  visible,
  event,
  detailLoading = false,
  onClose,
  onEdit,
}) => {
  if (!event) {
    return null;
  }

  const isFree = event.isFree !== false && !event.feePerPerson;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={() => {}}>
          <View style={styles.headerRow}>
            <View style={styles.headerTitleCol}>
              <Text style={styles.title} numberOfLines={2}>
                {event.name}
              </Text>
              {event.subtitle ? (
                <Text style={styles.subtitleText} numberOfLines={2}>
                  {event.subtitle}
                </Text>
              ) : null}
            </View>
            <TouchableOpacity
              onPress={onClose}
              activeOpacity={0.7}
              style={styles.closeBtn}
            >
              <VectorIcon
                type="Feather"
                name="x"
                size={wp(5)}
                color={COLORS.darkText}
              />
            </TouchableOpacity>
          </View>

          {detailLoading ? (
            <View style={styles.loaderBox}>
              <ActivityIndicator size="small" color={COLORS.primary} />
              <Text style={styles.loaderText}>Loading event details...</Text>
            </View>
          ) : null}

          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={styles.metaList}>
              <View style={styles.metaRow}>
                <VectorIcon
                  type="Feather"
                  name="calendar"
                  size={wp(4.2)}
                  color={COLORS.greenPrimary}
                />
                <Text style={styles.metaText}>{event.dateTimeLabel}</Text>
              </View>

              <View style={styles.metaRow}>
                <VectorIcon
                  type="Feather"
                  name="map-pin"
                  size={wp(4.2)}
                  color={COLORS.greenPrimary}
                />
                <Text style={styles.metaText}>{event.location}</Text>
              </View>

              <View style={styles.metaRow}>
                <VectorIcon
                  type="Feather"
                  name="tag"
                  size={wp(4.2)}
                  color={COLORS.greenPrimary}
                />
                <Text style={styles.metaText}>
                  {isFree ? 'Free Entry' : `₹${event.feePerPerson} per person`}
                </Text>
              </View>

              <View style={styles.metaRow}>
                <VectorIcon
                  type="Feather"
                  name="users"
                  size={wp(4.2)}
                  color={COLORS.greenPrimary}
                />
                <Text style={styles.metaText}>
                  RSVPs: {event.rsvpCount} / {event.maxGuests}
                </Text>
              </View>

              {event.organizerName ? (
                <View style={styles.metaRow}>
                  <VectorIcon
                    type="Feather"
                    name="user"
                    size={wp(4.2)}
                    color={COLORS.greenPrimary}
                  />
                  <Text style={styles.metaText}>
                    {event.organizerName}
                    {event.organizerRole ? ` · ${event.organizerRole}` : ''}
                  </Text>
                </View>
              ) : null}
            </View>

            {event.description ? (
              <View style={styles.descriptionBox}>
                <Text style={styles.descriptionLabel}>About this event</Text>
                <Text style={styles.descriptionText}>{event.description}</Text>
              </View>
            ) : null}

            {onEdit ? (
              <SubmitButton
                title="Edit Event"
                variant="outline"
                onPress={() => onEdit(event)}
                containerStyle={styles.editBtnContainer}
              />
            ) : null}
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

export default EventDetailModal;

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: wp(5),
    borderTopRightRadius: wp(5),
    paddingHorizontal: wp(5),
    paddingTop: hp(2.2),
    paddingBottom: hp(3.5),
    maxHeight: '85%',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: hp(1.5),
  },
  headerTitleCol: {
    flex: 1,
    marginRight: wp(3),
  },
  title: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.l2,
    color: COLORS.darkText,
  },
  subtitleText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
    marginTop: hp(0.3),
  },
  closeBtn: {
    padding: wp(1),
  },
  loaderBox: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: hp(1.2),
    gap: wp(2),
  },
  loaderText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.textSecondary,
  },
  metaList: {
    gap: hp(1.1),
    paddingVertical: hp(1.2),
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(2.5),
  },
  metaText: {
    flex: 1,
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.charcoalText,
  },
  descriptionBox: {
    marginTop: hp(1.5),
  },
  descriptionLabel: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.darkText,
    marginBottom: hp(0.4),
  },
  descriptionText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
    lineHeight: hp(2.2),
  },
  editBtnContainer: {
    marginTop: hp(2),
  },
});
