import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import {
  PollHeader,
  PollItemData,
  PollProgressBar,
} from '../../components/polls';
import { NOTIFICATIONS_SCREEN, POLL_RESULTS_SCREEN } from '../../navigations/url';
import { SCREENPARAMS } from '../../navigations/types';

const FALLBACK_POLL: PollItemData = {
  id: 'poll-fallback',
  question: 'Should we organise a weekend flea market in our society?',
  audience: 'Owners',
  participantsCount: 70,
  totalVotes: 70,
  closesLabel: 'Closes 25 Nov 2026',
  status: 'active',
  options: [
    {
      id: 'opt-1',
      label: 'Yes',
      votes: 42,
      percentage: 60,
      barColor: COLORS.badgeGreenText,
    },
    {
      id: 'opt-2',
      label: 'No',
      votes: 28,
      percentage: 40,
      barColor: COLORS.badgeUrgentText,
    },
  ],
};

const PollResultsScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<SCREENPARAMS>>();
  const route = useRoute<RouteProp<SCREENPARAMS, typeof POLL_RESULTS_SCREEN>>();
  const poll = route.params?.poll ?? FALLBACK_POLL;

  const totalVotes =
    poll.totalVotes ||
    poll.options.reduce((sum, option) => sum + option.votes, 0);

  return (
    <View style={styles.screen}>
      <View style={styles.headerWrapper}>
        <PollHeader
          title="Poll Results"
          onBackPress={() => navigation.goBack()}
          showNotificationButton
          onNotificationPress={() => navigation.navigate(NOTIFICATIONS_SCREEN)}
        />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.questionText}>{poll.question}</Text>
        <Text style={styles.metaText}>
          {poll.audience} · {poll.closesLabel}
        </Text>

        <View style={styles.totalBlock}>
          <Text style={styles.totalLabel}>Total votes</Text>
          <Text style={styles.totalValue}>{totalVotes}</Text>
        </View>

        <View style={styles.optionsContainer}>
          {poll.options.map(option => {
            const pct =
              totalVotes > 0
                ? Math.round((option.votes / totalVotes) * 100)
                : option.percentage;
            return (
              <PollProgressBar
                key={option.id}
                label={option.label}
                rightText={`${option.votes} votes · ${pct}%`}
                percentage={pct}
                barColor={option.barColor}
              />
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
};

export default PollResultsScreen;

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
    paddingTop: hp(1.5),
    paddingBottom: hp(4),
  },
  questionText: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.l2,
    color: COLORS.darkText,
    lineHeight: FONTSIZE.l2 * 1.4,
  },
  metaText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
    marginTop: hp(1),
  },
  totalBlock: {
    marginTop: hp(3),
  },
  totalLabel: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
  },
  totalValue: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.h4,
    color: COLORS.darkText,
    marginTop: hp(0.5),
  },
  optionsContainer: {
    marginTop: hp(3),
    gap: hp(2.4),
  },
});
