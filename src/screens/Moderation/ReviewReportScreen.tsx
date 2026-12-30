import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { COLORS } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import InputBox from '../../components/elements/InputBox';
import SubmitButton from '../../components/elements/SubmitButton';
import { EventHeader } from '../../components/events';
import {
  ModerationItemData,
  ReportAuthorCard,
} from '../../components/moderation';
import {
  NOTIFICATIONS_SCREEN,
  REVIEW_REPORT_SCREEN,
} from '../../navigations/url';
import { SCREENPARAMS } from '../../navigations/types';

const FALLBACK_ITEM: ModerationItemData = {
  id: 'mod-fallback',
  title: 'Reported community post',
  subtitle: 'Post · Reported by resident',
  residentLabel: 'Resident · A-204',
  flatLabel: 'Flat A-204',
  timestamp: 'Today, 10:30 AM',
  postedAtLabel: 'Posted 20 Nov, 10:30 AM',
  status: 'pending',
};

const ReviewReportScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<SCREENPARAMS>>();
  const route =
    useRoute<RouteProp<SCREENPARAMS, typeof REVIEW_REPORT_SCREEN>>();

  const item = route.params?.item ?? FALLBACK_ITEM;
  const [reviewNotes, setReviewNotes] = useState(item.reviewNotes ?? '');

  const handleDismissReport = () => {
    route.params?.onResolveReport?.(item.id, reviewNotes.trim() || undefined);
    Alert.alert('Report dismissed', 'The reported content remains visible.', [
      { text: 'OK', onPress: () => navigation.goBack() },
    ]);
  };

  const handleRemoveContent = () => {
    route.params?.onResolveReport?.(item.id, reviewNotes.trim() || undefined);
    Alert.alert(
      'Content removed',
      'The reported post or comment has been removed.',
      [{ text: 'OK', onPress: () => navigation.goBack() }],
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.headerWrapper}>
        <EventHeader
          title="Review Report"
          onBackPress={() => navigation.goBack()}
          showNotificationButton
          onNotificationPress={() => navigation.navigate(NOTIFICATIONS_SCREEN)}
        />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <ReportAuthorCard
          name="Resident name"
          metaText={`${item.flatLabel} · ${item.postedAtLabel}`}
        />

        <View style={styles.spacer} />

        <InputBox
          label="Review notes"
          value={reviewNotes}
          onChangeText={setReviewNotes}
          placeholder="Add an internal review note (optional)"
          containerStyle={styles.notesSpacing}
        />

        <SubmitButton
          title="Dismiss report"
          onPress={handleDismissReport}
          containerStyle={styles.noTopPadding}
        />

        <SubmitButton
          title="Remove content"
          variant="outline"
          onPress={handleRemoveContent}
          containerStyle={styles.secondaryBtnContainer}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default ReviewReportScreen;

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
    paddingBottom: hp(4),
  },
  spacer: {
    height: hp(4),
  },
  notesSpacing: {
    marginBottom: hp(2.4),
  },
  noTopPadding: {
    paddingTop: 0,
  },
  secondaryBtnContainer: {
    paddingTop: hp(1.4),
  },
});
