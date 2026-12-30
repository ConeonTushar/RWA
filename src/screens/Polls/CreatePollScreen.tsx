import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import DateTimePicker, {
  DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import moment from 'moment';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import CustomDropdown from '../../components/elements/CustomDropdown';
import InputBox from '../../components/elements/InputBox';
import SubmitButton from '../../components/elements/SubmitButton';
import {
  PollCheckboxGroup,
  PollCheckboxOption,
  PollHeader,
  PollItemData,
  PollResultsVisibility,
  PollType,
  PollVisibility,
} from '../../components/polls';
import VectorIcon from '../../components/elements/VectorIcon';
import { CREATE_POLL_SCREEN } from '../../navigations/url';
import { SCREENPARAMS } from '../../navigations/types';
import { useAppDispatch, useAppSelector } from '../../stores/hooks';
import {
  selectCreatePollLoading,
  selectPollAudienceOptions,
} from './Services/PollsSelectors';
import { createPoll, fetchPollAudienceOptions } from './Services/PollsSlices';
import {
  formatPollAudience,
  formatPollClosesLabel,
  POLL_BAR_PALETTE,
} from './Services/PollsHelpers';
import { showToast } from '../../services/helper';

const POLL_TYPE_OPTIONS: PollCheckboxOption<PollType>[] = [
  { id: 'single', label: 'Single Choice' },
  { id: 'multiple', label: 'Multiple Choice' },
];

const POLL_VISIBILITY_OPTIONS: PollCheckboxOption<PollVisibility>[] = [
  { id: 'named', label: 'Show voter names' },
  { id: 'anonymous', label: 'Anonymous voting' },
];

const RESULTS_VISIBILITY_OPTIONS: Array<{
  id: PollResultsVisibility;
  label: string;
}> = [
  { id: 'after_closing', label: 'Show after closing' },
  { id: 'live', label: 'Show live' },
];

const CreatePollScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<SCREENPARAMS>>();
  const route = useRoute<RouteProp<SCREENPARAMS, typeof CREATE_POLL_SCREEN>>();
  const dispatch = useAppDispatch();

  const createLoading = useAppSelector(selectCreatePollLoading);
  const audienceOptions = useAppSelector(selectPollAudienceOptions);

  const [question, setQuestion] = useState('');
  const [description, setDescription] = useState('');
  const [options, setOptions] = useState<string[]>(['', '']);
  const [audience, setAudience] = useState<number | string | null>(null);
  const [pollType, setPollType] = useState<PollType>('single');
  const [visibility, setVisibility] = useState<PollVisibility>('named');
  const [closingDate, setClosingDate] = useState<Date | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [resultsVisibility, setResultsVisibility] =
    useState<PollResultsVisibility>('after_closing');

  useEffect(() => {
    if (audienceOptions.length === 0) {
      dispatch(fetchPollAudienceOptions());
    }
  }, [dispatch, audienceOptions.length]);

  const handleOptionChange = (index: number, value: string) => {
    setOptions(prev => prev.map((item, idx) => (idx === index ? value : item)));
  };

  const handleAddOption = () => {
    setOptions(prev => [...prev, '']);
  };

  const handleRemoveOption = (index: number) => {
    if (options.length <= 2) {
      return;
    }
    setOptions(prev => prev.filter((_, idx) => idx !== index));
  };

  const handleDateChange = (
    event: DateTimePickerEvent,
    selectedDate?: Date,
  ) => {
    if (Platform.OS === 'android') {
      setShowDatePicker(false);
    }
    if (event.type === 'set' && selectedDate) {
      setClosingDate(selectedDate);
    }
  };

  const handlePublishPoll = async () => {
    if (!question.trim()) {
      showToast({
        type: 'error',
        title: 'Missing question',
        message: 'Please enter your poll question.',
      });
      return;
    }
    const validOptions = options.map(o => o.trim()).filter(Boolean);
    if (validOptions.length < 2) {
      showToast({
        type: 'error',
        title: 'Poll options',
        message: 'Please enter at least 2 poll options.',
      });
      return;
    }
    if (!audience) {
      showToast({
        type: 'error',
        title: 'Missing audience',
        message: 'Please select the poll audience.',
      });
      return;
    }
    if (!closingDate) {
      showToast({
        type: 'error',
        title: 'Closing date',
        message: 'Please select a poll closing date.',
      });
      return;
    }

    const closingDateIso = moment(closingDate).endOf('day').toISOString();

    try {
      const created = await dispatch(
        createPoll({
          question: question.trim(),
          ...(description.trim() ? { description: description.trim() } : {}),
          options: validOptions,
          audience,
          pollType: pollType === 'multiple' ? 'multiple_choice' : 'single_choice',
          showVoterNames: visibility === 'named',
          anonymousVoting: visibility === 'anonymous',
          closingDate: closingDateIso,
          resultsVisibility,
        }),
      ).unwrap();

      const mappedPoll: PollItemData = {
        id: String(created.id),
        question: created.question,
        description: created.description,
        audience: formatPollAudience(created.audience),
        participantsCount: created.totalVotes ?? 0,
        totalVotes: created.totalVotes ?? 0,
        closesLabel: formatPollClosesLabel(
          created.closingDate,
          created.status,
        ),
        status: created.status === 'closed' ? 'closed' : 'active',
        pollType,
        visibility,
        resultsVisibility,
        options: (created.options ?? []).map((label, idx) => ({
          id: `${created.id}-opt-${idx}`,
          label,
          votes: 0,
          percentage: 0,
          barColor: POLL_BAR_PALETTE[idx % POLL_BAR_PALETTE.length],
        })),
      };

      showToast({
        type: 'success',
        title: 'Poll published',
        message: 'Your poll is now live for residents.',
      });
      route.params?.onCreatePoll?.(mappedPoll);
      navigation.goBack();
    } catch (err: any) {
      showToast({
        type: 'error',
        title: 'Failed to create poll',
        message: typeof err === 'string' ? err : 'Please try again.',
      });
    }
  };

  const formattedClosingDate = closingDate
    ? moment(closingDate).format('DD MMM YYYY')
    : '';

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.headerWrapper}>
        <PollHeader
          title="Create Poll"
          onBackPress={() => navigation.goBack()}
        />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <InputBox
          label="Poll Question"
          required
          value={question}
          onChangeText={setQuestion}
          placeholder="Enter your poll question"
          containerStyle={styles.fieldSpacing}
        />

        <InputBox
          label="Description"
          value={description}
          onChangeText={setDescription}
          placeholder="Add more details"
          containerStyle={styles.fieldSpacing}
        />

        <View style={styles.optionsSection}>
          <Text style={styles.sectionLabel}>Poll Options</Text>
          <View style={styles.optionsList}>
            {options.map((opt, index) => (
              <View key={`option-${index}`} style={styles.optionInputBox}>
                <TextInput
                  value={opt}
                  onChangeText={val => handleOptionChange(index, val)}
                  placeholder={`Option ${index + 1}`}
                  placeholderTextColor={COLORS.placeholder}
                  style={styles.optionInput}
                />
                {options.length > 2 && (
                  <TouchableOpacity
                    accessibilityRole="button"
                    accessibilityLabel={`Remove option ${index + 1}`}
                    onPress={() => handleRemoveOption(index)}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    <VectorIcon
                      type="Feather"
                      name="x"
                      size={wp(4)}
                      color={COLORS.textSecondary}
                    />
                  </TouchableOpacity>
                )}
              </View>
            ))}
          </View>

          <TouchableOpacity
            activeOpacity={0.7}
            onPress={handleAddOption}
            style={styles.addOptionBtn}
          >
            <Text style={styles.addOptionText}>+ Add another option</Text>
          </TouchableOpacity>
        </View>

        <CustomDropdown
          label="Audience"
          required
          data={audienceOptions}
          value={audience}
          onChange={setAudience}
          placeholder="Owners / Owners and tenants"
          containerStyle={styles.dropdownSpacing}
        />

        <PollCheckboxGroup
          title="Poll Type"
          options={POLL_TYPE_OPTIONS}
          selectedValue={pollType}
          onSelect={setPollType}
          containerStyle={styles.groupSpacing}
        />

        <PollCheckboxGroup
          title="Poll Visibility"
          options={POLL_VISIBILITY_OPTIONS}
          selectedValue={visibility}
          onSelect={setVisibility}
          containerStyle={styles.groupSpacing}
        />

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => setShowDatePicker(true)}
        >
          <View pointerEvents="none">
            <InputBox
              label="Poll Closing Date"
              required
              value={formattedClosingDate}
              onChangeText={() => {}}
              placeholder="Select closing date"
              editable={false}
              rightIcon={
                <VectorIcon
                  type="Feather"
                  name="calendar"
                  size={wp(4.8)}
                  color={COLORS.darkText}
                />
              }
              containerStyle={styles.fieldSpacing}
            />
          </View>
        </TouchableOpacity>

        <View style={styles.resultsVisibilitySection}>
          <Text style={styles.sectionLabel}>Results Visibility</Text>
          <View style={styles.chipsRow}>
            {RESULTS_VISIBILITY_OPTIONS.map(item => {
              const selected = resultsVisibility === item.id;
              return (
                <TouchableOpacity
                  key={item.id}
                  activeOpacity={0.75}
                  onPress={() => setResultsVisibility(item.id)}
                  style={[
                    styles.visibilityChip,
                    selected && styles.visibilityChipSelected,
                  ]}
                >
                  <Text
                    style={[
                      styles.visibilityChipText,
                      selected && styles.visibilityChipTextSelected,
                    ]}
                  >
                    {item.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <SubmitButton
          title="Publish Poll"
          onPress={handlePublishPoll}
          loading={createLoading}
          disabled={createLoading}
          containerStyle={styles.publishBtnContainer}
        />
      </ScrollView>

      <Modal
        visible={showDatePicker && Platform.OS === 'ios'}
        transparent
        animationType="fade"
        onRequestClose={() => setShowDatePicker(false)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setShowDatePicker(false)}
        >
          <Pressable style={styles.iosPickerCard} onPress={() => {}}>
            <View style={styles.iosPickerHeader}>
              <Text style={styles.iosPickerTitle}>Select closing date</Text>
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => {
                  if (!closingDate) {
                    setClosingDate(new Date());
                  }
                  setShowDatePicker(false);
                }}
              >
                <Text style={styles.iosPickerDone}>Done</Text>
              </TouchableOpacity>
            </View>
            <DateTimePicker
              value={closingDate ?? new Date()}
              mode="date"
              display="spinner"
              minimumDate={new Date()}
              onChange={handleDateChange}
            />
          </Pressable>
        </Pressable>
      </Modal>

      {showDatePicker && Platform.OS === 'android' && (
        <DateTimePicker
          value={closingDate ?? new Date()}
          mode="date"
          minimumDate={new Date()}
          onChange={handleDateChange}
        />
      )}
    </KeyboardAvoidingView>
  );
};

export default CreatePollScreen;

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
    paddingTop: hp(1),
    paddingBottom: hp(4),
  },
  fieldSpacing: {
    marginBottom: hp(2),
  },
  dropdownSpacing: {
    marginBottom: hp(2.4),
  },
  optionsSection: {
    marginBottom: hp(2),
  },
  sectionLabel: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.tiny,
    color: COLORS.darkText,
    marginBottom: hp(1.2),
  },
  optionsList: {
    gap: hp(1.2),
  },
  optionInputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    height: hp(6),
    borderRadius: wp(6),
    borderWidth: 1,
    borderColor: COLORS.inputBorder,
    paddingHorizontal: wp(4.5),
    backgroundColor: COLORS.white,
  },
  optionInput: {
    flex: 1,
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
    paddingVertical: 0,
  },
  addOptionBtn: {
    alignSelf: 'flex-end',
    marginTop: hp(1),
  },
  addOptionText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.darkText,
  },
  groupSpacing: {
    marginBottom: hp(2.2),
  },
  resultsVisibilitySection: {
    marginTop: hp(1.2),
    marginBottom: hp(3),
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: wp(2.5),
  },
  visibilityChip: {
    paddingHorizontal: wp(4.5),
    paddingVertical: hp(0.95),
    borderRadius: wp(5),
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    backgroundColor: COLORS.white,
  },
  visibilityChipSelected: {
    backgroundColor: COLORS.approvalChipActiveBg,
    borderColor: COLORS.approvalChipActiveBg,
  },
  visibilityChipText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
  },
  visibilityChipTextSelected: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    color: COLORS.approvalChipActiveText,
  },
  publishBtnContainer: {
    paddingTop: 0,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'flex-end',
  },
  iosPickerCard: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: wp(5),
    borderTopRightRadius: wp(5),
    paddingBottom: hp(2),
  },
  iosPickerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: wp(5),
    paddingVertical: hp(1.6),
    borderBottomWidth: 1,
    borderBottomColor: COLORS.cardBorder,
  },
  iosPickerTitle: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
  },
  iosPickerDone: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.primary,
  },
});
