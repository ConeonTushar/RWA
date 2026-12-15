import React, { useEffect } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import SubmitButton from '../../components/elements/SubmitButton';
import VectorIcon from '../../components/elements/VectorIcon';
import { PollHeader, PollProgressBar } from '../../components/polls';
import { NOTIFICATIONS_SCREEN, POLL_RESULTS_SCREEN } from '../../navigations/url';
import { SCREENPARAMS } from '../../navigations/types';
import { useAppDispatch, useAppSelector } from '../../stores/hooks';
import {
  selectPollResults,
  selectPollResultsError,
  selectPollResultsLoading,
} from './Services/PollsSelectors';
import { clearPollResults, fetchPollResults } from './Services/PollsSlices';
import {
  formatPollAudience,
  formatPollClosesLabel,
  POLL_BAR_PALETTE,
} from './Services/PollsHelpers';

const PollResultsScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<SCREENPARAMS>>();
  const route = useRoute<RouteProp<SCREENPARAMS, typeof POLL_RESULTS_SCREEN>>();
  const dispatch = useAppDispatch();

  const pollId = route.params?.pollId ?? route.params?.poll?.id;
  const pollResults = useAppSelector(selectPollResults);
  const resultsLoading = useAppSelector(selectPollResultsLoading);
  const resultsError = useAppSelector(selectPollResultsError);

  useEffect(() => {
    if (pollId) {
      dispatch(fetchPollResults(pollId));
    }
    return () => {
      dispatch(clearPollResults());
    };
  }, [dispatch, pollId]);

  const handleRetry = () => {
    if (pollId) {
      dispatch(fetchPollResults(pollId));
    }
  };

  const question = pollResults?.question ?? route.params?.poll?.question ?? '';
  const audienceLabel = pollResults
    ? formatPollAudience(pollResults.audience)
    : route.params?.poll?.audience ?? '';
  const closesLabel = pollResults
    ? formatPollClosesLabel(pollResults.closingDate, pollResults.status)
    : route.params?.poll?.closesLabel ?? '';
  const totalVotes = pollResults?.totalVotes ?? 0;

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

      {resultsLoading && !pollResults ? (
        <View style={styles.centerState}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : resultsError && !pollResults ? (
        <View style={styles.centerState}>
          <VectorIcon
            type="MaterialCommunityIcons"
            name="poll"
            size={wp(9)}
            color={COLORS.mutedText}
          />
          <Text style={styles.stateTitle}>Unable to load results</Text>
          <Text style={styles.stateSubtitle}>{resultsError}</Text>
          {pollId ? (
            <SubmitButton
              title="Retry"
              variant="outline"
              onPress={handleRetry}
              containerStyle={styles.retryBtnContainer}
              buttonStyle={styles.retryBtn}
            />
          ) : null}
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.questionText}>{question}</Text>
          <Text style={styles.metaText}>
            {[audienceLabel, closesLabel].filter(Boolean).join(' · ')}
          </Text>

          <View style={styles.totalBlock}>
            <Text style={styles.totalLabel}>Total votes</Text>
            <Text style={styles.totalValue}>{totalVotes}</Text>
          </View>

          {pollResults?.resultsAvailable === false ? (
            <View style={styles.unavailableBox}>
              <Text style={styles.unavailableTitle}>
                Results not available yet
              </Text>
              <Text style={styles.unavailableSubtitle}>
                Results for this poll will be visible after the poll closes.
              </Text>
            </View>
          ) : (
            <View style={styles.optionsContainer}>
              {(pollResults?.options ?? []).map((option, idx) => {
                const pct = Number(option.percentage ?? 0);
                const votes = Number(option.votes ?? 0);
                return (
                  <PollProgressBar
                    key={`${option.option}-${idx}`}
                    label={option.option}
                    rightText={`${votes} votes · ${pct}%`}
                    percentage={pct}
                    barColor={POLL_BAR_PALETTE[idx % POLL_BAR_PALETTE.length]}
                  />
                );
              })}
            </View>
          )}
        </ScrollView>
      )}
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
  centerState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: wp(8),
  },
  stateTitle: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
    marginTop: hp(1.4),
  },
  stateSubtitle: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
    marginTop: hp(0.5),
    textAlign: 'center',
  },
  retryBtnContainer: {
    marginTop: hp(2),
    width: wp(36),
  },
  retryBtn: {
    height: hp(4.8),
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
  unavailableBox: {
    marginTop: hp(3),
    padding: wp(4.5),
    borderRadius: wp(4),
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    backgroundColor: COLORS.white,
  },
  unavailableTitle: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
  },
  unavailableSubtitle: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
    marginTop: hp(0.6),
  },
});
