import React, { useEffect } from 'react';
import {
  ActivityIndicator,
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
  const audienceLabel = pollResults?.audience
    ? formatPollAudience(pollResults.audience)
    : route.params?.poll?.audience ?? '';
  const closesLabel = pollResults?.closingDate
    ? formatPollClosesLabel(pollResults.closingDate, pollResults.status)
    : route.params?.poll?.closesLabel ?? '';
  const totalVotes = pollResults?.totalVotes ?? 0;
  const voters = pollResults?.voters ?? [];

  const formatVotedAt = (iso?: string) => {
    if (!iso) return '';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  };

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
            <>
              <View style={styles.optionsContainer}>
                {(pollResults?.options ?? []).map((option, idx) => {
                  const label = option.optionText ?? option.option ?? '';
                  const pct = Number(option.percentage ?? 0);
                  const votes = Number(option.votesCount ?? option.votes ?? 0);
                  return (
                    <PollProgressBar
                      key={`${option.id ?? label}-${idx}`}
                      label={label}
                      rightText={`${votes} ${votes === 1 ? 'vote' : 'votes'} · ${pct}%`}
                      percentage={pct}
                      barColor={POLL_BAR_PALETTE[idx % POLL_BAR_PALETTE.length]}
                    />
                  );
                })}
              </View>

              {/* Voters Section */}
              <View style={styles.votersSection}>
                <View style={styles.votersHeaderRow}>
                  <Text style={styles.votersTitle}>Voters</Text>
                  <View style={styles.votersCountPill}>
                    <Text style={styles.votersCountText}>{voters.length}</Text>
                  </View>
                </View>

                {voters.length > 0 ? (
                  <View style={styles.votersList}>
                    {voters.map((voter, idx) => {
                      const initials = (voter.userName || 'U')
                        .trim()
                        .split(/\s+/)
                        .map(part => part[0])
                        .join('')
                        .slice(0, 2)
                        .toUpperCase();
                      const locationParts = [
                        voter.tower ? `Tower ${voter.tower}` : '',
                        voter.flat ? `Flat ${voter.flat}` : '',
                      ].filter(Boolean);
                      const timeText = formatVotedAt(voter.votedAt);

                      return (
                        <View
                          key={`${voter.userId}-${voter.optionId ?? idx}`}
                          style={styles.voterCard}
                        >
                          <View style={styles.voterAvatar}>
                            <Text style={styles.voterAvatarText}>
                              {initials}
                            </Text>
                          </View>

                          <View style={styles.voterInfo}>
                            <Text style={styles.voterName} numberOfLines={1}>
                              {voter.userName}
                            </Text>
                            <Text style={styles.voterMeta} numberOfLines={1}>
                              {[locationParts.join(' · '), timeText]
                                .filter(Boolean)
                                .join(' · ')}
                            </Text>
                          </View>

                          {voter.optionText ? (
                            <View style={styles.voterOptionPill}>
                              <Text
                                style={styles.voterOptionText}
                                numberOfLines={1}
                              >
                                {voter.optionText}
                              </Text>
                            </View>
                          ) : null}
                        </View>
                      );
                    })}
                  </View>
                ) : (
                  <View style={styles.emptyVotersBox}>
                    <Text style={styles.emptyVotersText}>
                      {pollResults?.visibility === 'anonymous'
                        ? 'Voter names are hidden for this anonymous poll.'
                        : 'No votes recorded yet.'}
                    </Text>
                  </View>
                )}
              </View>
            </>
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
    paddingTop: Platform.OS === 'ios' ? hp(0.8) : 0,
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
  votersSection: {
    marginTop: hp(3.5),
  },
  votersHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(2),
    marginBottom: hp(1.4),
  },
  votersTitle: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
  },
  votersCountPill: {
    minWidth: wp(6),
    height: wp(5.5),
    borderRadius: wp(2.75),
    paddingHorizontal: wp(1.8),
    backgroundColor: COLORS.badgeGreenBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  votersCountText: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.greenPrimary,
  },
  votersList: {
    gap: hp(1.2),
  },
  voterCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: wp(3.5),
    paddingVertical: hp(1.4),
    borderRadius: wp(3.8),
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    backgroundColor: COLORS.white,
  },
  voterAvatar: {
    width: wp(10),
    height: wp(10),
    borderRadius: wp(5),
    backgroundColor: COLORS.applicantMintEnd,
    borderWidth: 1,
    borderColor: COLORS.applicantMintBorder,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: wp(3),
  },
  voterAvatarText: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.greenPrimary,
  },
  voterInfo: {
    flex: 1,
    paddingRight: wp(2),
  },
  voterName: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.minTiny,
    color: COLORS.darkText,
  },
  voterMeta: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.textSecondary,
    marginTop: hp(0.25),
  },
  voterOptionPill: {
    maxWidth: wp(28),
    backgroundColor: COLORS.lightGrey,
    paddingHorizontal: wp(2.6),
    paddingVertical: hp(0.5),
    borderRadius: wp(3),
  },
  voterOptionText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.darkText,
  },
  emptyVotersBox: {
    padding: wp(4),
    borderRadius: wp(3.5),
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    backgroundColor: COLORS.lightGrey,
    alignItems: 'center',
  },
  emptyVotersText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
});
