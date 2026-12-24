import React, { useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import DateTimePicker, {
  DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import moment from 'moment';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import SubmitButton from '../elements/SubmitButton';
import VectorIcon from '../elements/VectorIcon';

export interface ScheduleNoticeModalProps {
  visible: boolean;
  loading?: boolean;
  onSchedule: (scheduledAt: string, displayLabel: string) => void;
  onCancel: () => void;
}

const ScheduleNoticeModal: React.FC<ScheduleNoticeModalProps> = ({
  visible,
  loading = false,
  onSchedule,
  onCancel,
}) => {
  const [publishDate, setPublishDate] = useState<Date | null>(null);
  const [publishTime, setPublishTime] = useState<Date | null>(null);
  const [activePicker, setActivePicker] = useState<'date' | 'time' | null>(
    null,
  );
  const [error, setError] = useState('');

  const handlePickerChange = (
    event: DateTimePickerEvent,
    selectedValue?: Date,
  ) => {
    const mode = activePicker;
    if (Platform.OS === 'android') {
      setActivePicker(null);
    }
    if (event.type === 'dismissed' || !selectedValue) {
      return;
    }
    if (mode === 'date') {
      setPublishDate(selectedValue);
      setError('');
    } else if (mode === 'time') {
      setPublishTime(selectedValue);
      setError('');
    }
  };

  const handleConfirmIosPicker = () => {
    if (activePicker === 'date' && !publishDate) {
      setPublishDate(new Date());
    }
    if (activePicker === 'time' && !publishTime) {
      setPublishTime(new Date());
    }
    setError('');
    setActivePicker(null);
  };

  const handleConfirm = () => {
    if (!publishDate || !publishTime) {
      setError('Please select both publish date and time.');
      return;
    }

    const combined = moment(publishDate)
      .hour(moment(publishTime).hour())
      .minute(moment(publishTime).minute())
      .second(0)
      .millisecond(0);

    const scheduledAt = combined.format('YYYY-MM-DD HH:mm:ss');
    const displayLabel = combined.format('DD MMM YYYY · hh:mm A');

    setError('');
    onSchedule(scheduledAt, displayLabel);
  };

  const handleClose = () => {
    setError('');
    setActivePicker(null);
    onCancel();
  };

  const formattedDate = publishDate
    ? moment(publishDate).format('DD MMM YYYY')
    : '';
  const formattedTime = publishTime
    ? moment(publishTime).format('hh:mm A')
    : '';

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <Text style={styles.titleText}>
            When should this notice be published?
          </Text>

          <View style={styles.fieldContainer}>
            <View style={styles.labelContainer}>
              <Text style={styles.label}>Publish date</Text>
            </View>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => setActivePicker('date')}
              style={styles.selector}
            >
              <Text
                style={[
                  styles.selectorText,
                  !formattedDate && styles.placeholderText,
                ]}
              >
                {formattedDate || 'Select the date'}
              </Text>
              <VectorIcon
                type="Feather"
                name="calendar"
                size={wp(4.8)}
                color={COLORS.darkText}
              />
            </TouchableOpacity>
          </View>

          <View style={styles.fieldContainer}>
            <View style={styles.labelContainer}>
              <Text style={styles.label}>Publish time</Text>
            </View>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => setActivePicker('time')}
              style={styles.selector}
            >
              <Text
                style={[
                  styles.selectorText,
                  !formattedTime && styles.placeholderText,
                ]}
              >
                {formattedTime || 'Select the time'}
              </Text>
              <VectorIcon
                type="Feather"
                name="calendar"
                size={wp(4.8)}
                color={COLORS.darkText}
              />
            </TouchableOpacity>
          </View>

          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          <SubmitButton
            title="Schedule"
            onPress={handleConfirm}
            loading={loading}
            containerStyle={styles.primaryBtnContainer}
          />

          <SubmitButton
            title="Cancel"
            variant="outline"
            onPress={handleClose}
            disabled={loading}
            containerStyle={styles.secondaryBtnContainer}
          />
        </View>
      </View>

      {Platform.OS === 'ios' && activePicker !== null && (
        <Modal
          visible
          transparent
          animationType="fade"
          onRequestClose={() => setActivePicker(null)}
        >
          <Pressable
            style={styles.iosPickerBackdrop}
            onPress={() => setActivePicker(null)}
          >
            <Pressable style={styles.iosPickerCard} onPress={() => {}}>
              <View style={styles.iosPickerHeader}>
                <Text style={styles.iosPickerTitle}>
                  {activePicker === 'date'
                    ? 'Select publish date'
                    : 'Select publish time'}
                </Text>
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={handleConfirmIosPicker}
                >
                  <Text style={styles.iosPickerDone}>Done</Text>
                </TouchableOpacity>
              </View>
              <DateTimePicker
                value={
                  activePicker === 'date'
                    ? publishDate ?? new Date()
                    : publishTime ?? new Date()
                }
                mode={activePicker}
                display="spinner"
                minimumDate={activePicker === 'date' ? new Date() : undefined}
                onChange={handlePickerChange}
              />
            </Pressable>
          </Pressable>
        </Modal>
      )}

      {Platform.OS === 'android' && activePicker !== null && (
        <DateTimePicker
          value={
            activePicker === 'date'
              ? publishDate ?? new Date()
              : publishTime ?? new Date()
          }
          mode={activePicker}
          minimumDate={activePicker === 'date' ? new Date() : undefined}
          onChange={handlePickerChange}
        />
      )}
    </Modal>
  );
};

export default ScheduleNoticeModal;

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 15, 17, 0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    width: '100%',
    backgroundColor: COLORS.white,
    borderTopLeftRadius: wp(6),
    borderTopRightRadius: wp(6),
    paddingHorizontal: wp(5.5),
    paddingTop: hp(3),
    paddingBottom: hp(3.5),
  },
  titleText: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.l2,
    color: COLORS.darkText,
    marginBottom: hp(2),
  },
  fieldContainer: {
    width: '100%',
    marginTop: 10,
    marginBottom: 16,
    position: 'relative',
  },
  labelContainer: {
    position: 'absolute',
    top: -9,
    left: 20,
    zIndex: 2,
    backgroundColor: COLORS.white,
    paddingHorizontal: 6,
  },
  label: {
    fontSize: FONTSIZE.xsmall,
    fontFamily: FONTS.REGULAR_OUTFIT,
    color: COLORS.textSecondary,
  },
  selector: {
    minHeight: hp(6.2),
    borderWidth: 1,
    borderColor: COLORS.inputBorder,
    borderRadius: hp(1.4),
    paddingHorizontal: wp(4),
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: COLORS.white,
  },
  selectorText: {
    fontSize: FONTSIZE.minTiny,
    fontFamily: FONTS.REGULAR_OUTFIT,
    color: COLORS.darkText,
  },
  placeholderText: {
    color: COLORS.placeholder,
  },
  errorText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.red,
    marginTop: hp(0.2),
  },
  primaryBtnContainer: {
    paddingTop: hp(1.8),
  },
  secondaryBtnContainer: {
    paddingTop: hp(1.4),
  },
  iosPickerBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 15, 17, 0.4)',
    justifyContent: 'flex-end',
  },
  iosPickerCard: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: wp(5),
    borderTopRightRadius: wp(5),
    paddingBottom: hp(2.5),
  },
  iosPickerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: wp(5),
    paddingVertical: hp(1.5),
    borderBottomWidth: 1,
    borderBottomColor: COLORS.cardBorder,
  },
  iosPickerTitle: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.minTiny,
    color: COLORS.darkText,
  },
  iosPickerDone: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.minTiny,
    color: COLORS.greenPrimary,
  },
});
