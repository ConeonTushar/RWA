import React, { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import InputBox from '../elements/InputBox';
import SubmitButton from '../elements/SubmitButton';

export interface CloseIncidentModalProps {
  visible: boolean;
  onCloseIncident: (outcome: string, note: string) => void;
  onDismiss: () => void;
}

const CloseIncidentModal: React.FC<CloseIncidentModalProps> = ({
  visible,
  onCloseIncident,
  onDismiss,
}) => {
  const [outcome, setOutcome] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  const handleConfirm = () => {
    if (!outcome.trim()) {
      setError('Please enter an incident outcome.');
      return;
    }
    setError('');
    onCloseIncident(outcome.trim(), note.trim());
    setOutcome('');
    setNote('');
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onDismiss}
    >
      <View style={styles.backdrop}>
        <Pressable style={styles.backdropTouch} onPress={onDismiss} />
        <View style={styles.sheet}>
          <Text style={styles.titleText}>Close incident</Text>

          <InputBox
            label="Outcome"
            value={outcome}
            onChangeText={val => {
              setOutcome(val);
              setError('');
            }}
            placeholder="Enter incident outcome"
            containerStyle={styles.fieldSpacing}
          />

          <InputBox
            label="Note"
            multiline
            numberOfLines={3}
            value={note}
            onChangeText={setNote}
            placeholder="Add details of the action taken..."
            containerStyle={styles.fieldSpacing}
          />

          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          <SubmitButton
            title="Close incident"
            onPress={handleConfirm}
            containerStyle={styles.submitContainer}
          />
        </View>
      </View>
    </Modal>
  );
};

export default CloseIncidentModal;

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 15, 17, 0.45)',
    justifyContent: 'flex-end',
  },
  backdropTouch: {
    flex: 1,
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
    marginBottom: hp(1.2),
  },
  fieldSpacing: {
    marginBottom: hp(1.4),
  },
  errorText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.red,
    marginBottom: hp(1),
  },
  submitContainer: {
    paddingTop: hp(1.2),
  },
});
