import React, { useState } from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import CustomDropdown, { DropdownItem } from '../elements/CustomDropdown';
import SubmitButton from '../elements/SubmitButton';
import VectorIcon from '../elements/VectorIcon';

export interface ScheduleNoticeModalProps {
  visible: boolean;
  onSchedule: (publishDate: string, publishTime: string) => void;
  onCancel: () => void;
}

const DATE_OPTIONS: DropdownItem[] = [
  { id: '01 Dec 2026', name: '01 Dec 2026' },
  { id: '02 Dec 2026', name: '02 Dec 2026' },
  { id: '05 Dec 2026', name: '05 Dec 2026' },
  { id: '10 Dec 2026', name: '10 Dec 2026' },
];

const TIME_OPTIONS: DropdownItem[] = [
  { id: '09:00 AM', name: '09:00 AM' },
  { id: '12:00 PM', name: '12:00 PM' },
  { id: '04:00 PM', name: '04:00 PM' },
  { id: '06:00 PM', name: '06:00 PM' },
];

const ScheduleNoticeModal: React.FC<ScheduleNoticeModalProps> = ({
  visible,
  onSchedule,
  onCancel,
}) => {
  const [publishDate, setPublishDate] = useState<string | null>(null);
  const [publishTime, setPublishTime] = useState<string | null>(null);
  const [error, setError] = useState('');

  const handleConfirm = () => {
    if (!publishDate || !publishTime) {
      setError('Please select both publish date and time.');
      return;
    }
    setError('');
    onSchedule(publishDate, publishTime);
    setPublishDate(null);
    setPublishTime(null);
  };

  const handleClose = () => {
    setError('');
    onCancel();
  };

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

          <CustomDropdown
            label="Publish date"
            data={DATE_OPTIONS}
            value={publishDate}
            onChange={val => {
              setPublishDate(val);
              setError('');
            }}
            placeholder="Select the date"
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
            label="Publish time"
            data={TIME_OPTIONS}
            value={publishTime}
            onChange={val => {
              setPublishTime(val);
              setError('');
            }}
            placeholder="Select the time"
            rightIcon={
              <VectorIcon
                type="Feather"
                name="calendar"
                size={wp(4.8)}
                color={COLORS.darkText}
              />
            }
          />

          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          <SubmitButton
            title="Schedule"
            onPress={handleConfirm}
            containerStyle={styles.primaryBtnContainer}
          />

          <SubmitButton
            title="Cancel"
            variant="outline"
            onPress={handleClose}
            containerStyle={styles.secondaryBtnContainer}
          />
        </View>
      </View>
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
    marginBottom: hp(1.5),
  },
  errorText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.red,
    marginTop: hp(0.5),
  },
  primaryBtnContainer: {
    paddingTop: hp(2),
  },
  secondaryBtnContainer: {
    paddingTop: hp(1.4),
  },
});
