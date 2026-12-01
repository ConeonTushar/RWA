import React from 'react';
import { StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import SubmitButton from '../elements/SubmitButton';
import PollProgressBar from './PollProgressBar';
import { PollItemData } from './types';

export interface PollCardProps {
  poll: PollItemData;
  onViewResults: (poll: PollItemData) => void;
  containerStyle?: StyleProp<ViewStyle>;
}

const PollCard: React.FC<PollCardProps> = ({
  poll,
  onViewResults,
  containerStyle,
}) => {
  return (
    <View style={[styles.card, containerStyle]}>
      <Text style={styles.questionText}>{poll.question}</Text>
      <Text style={styles.metaText}>
        {poll.participantsCount} participants · {poll.closesLabel}
      </Text>

      <View style={styles.optionsContainer}>
        {poll.options.map(option => (
          <PollProgressBar
            key={option.id}
            label={option.label}
            rightText={`${option.percentage}%`}
            percentage={option.percentage}
            barColor={option.barColor}
          />
        ))}
      </View>

      <SubmitButton
        title="View results"
        variant="outline"
        onPress={() => onViewResults(poll)}
        containerStyle={styles.resultsBtnContainer}
        buttonStyle={styles.resultsBtn}
      />
    </View>
  );
};

export default PollCard;

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.white,
    borderRadius: wp(4.5),
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    paddingHorizontal: wp(4.5),
    paddingVertical: hp(2.2),
  },
  questionText: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
    lineHeight: FONTSIZE.small * 1.4,
  },
  metaText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.textSecondary,
    marginTop: hp(0.6),
  },
  optionsContainer: {
    marginTop: hp(1.8),
    gap: hp(1.4),
  },
  resultsBtnContainer: {
    paddingTop: hp(2.2),
  },
  resultsBtn: {
    height: hp(5.2),
    borderRadius: wp(6),
  },
});
