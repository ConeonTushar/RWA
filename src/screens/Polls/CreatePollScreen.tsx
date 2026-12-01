import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import CustomDropdown, {
  DropdownItem,
} from '../../components/elements/CustomDropdown';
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

const AUDIENCE_OPTIONS: DropdownItem[] = [
  { id: 'Owners', name: 'Owners' },
  { id: 'Owners and tenants', name: 'Owners and tenants' },
  { id: 'Tenants', name: 'Tenants' },
  { id: 'All residents', name: 'All residents' },
];

const CLOSING_DATE_OPTIONS: DropdownItem[] = [
  { id: '25 Nov 2026', name: '25 Nov 2026' },
  { id: '30 Nov 2026', name: '30 Nov 2026' },
  { id: '05 Dec 2026', name: '05 Dec 2026' },
  { id: '15 Dec 2026', name: '15 Dec 2026' },
];

const BAR_PALETTE = [
  COLORS.badgeGreenText,
  COLORS.badgeUrgentText,
  COLORS.lightPrimary,
  COLORS.approvalAmberText,
];

const CreatePollScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<SCREENPARAMS>>();
  const route = useRoute<RouteProp<SCREENPARAMS, typeof CREATE_POLL_SCREEN>>();

  const [question, setQuestion] = useState('');
  const [description, setDescription] = useState('');
  const [options, setOptions] = useState<string[]>(['', '']);
  const [audience, setAudience] = useState<string | null>(null);
  const [pollType, setPollType] = useState<PollType>('single');
  const [visibility, setVisibility] = useState<PollVisibility>('named');
  const [closingDate, setClosingDate] = useState<string | null>(null);
  const [resultsVisibility, setResultsVisibility] =
    useState<PollResultsVisibility>('after_closing');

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

  const handlePublishPoll = () => {
    if (!question.trim()) {
      Alert.alert('Missing question', 'Please enter your poll question.');
      return;
    }
    const validOptions = options.map(o => o.trim()).filter(Boolean);
    if (validOptions.length < 2) {
      Alert.alert('Poll options', 'Please enter at least 2 poll options.');
      return;
    }
    if (!audience) {
      Alert.alert('Missing audience', 'Please select the poll audience.');
      return;
    }
    if (!closingDate) {
      Alert.alert('Closing date', 'Please select a poll closing date.');
      return;
    }

    const newPoll: PollItemData = {
      id: `poll-${Date.now()}`,
      question: question.trim(),
      description: description.trim() || undefined,
      audience,
      participantsCount: 0,
      totalVotes: 0,
      closesLabel: `Closes ${closingDate}`,
      status: 'active',
      pollType,
      visibility,
      resultsVisibility,
      options: validOptions.map((label, idx) => ({
        id: `opt-${idx + 1}`,
        label,
        votes: 0,
        percentage: 0,
        barColor: BAR_PALETTE[idx % BAR_PALETTE.length],
      })),
    };

    route.params?.onCreatePoll?.(newPoll);
    Alert.alert('Poll published', 'Your poll is now live for residents.', [
      { text: 'OK', onPress: () => navigation.goBack() },
    ]);
  };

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
          data={AUDIENCE_OPTIONS}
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

        <CustomDropdown
          label="Poll Closing Date"
          required
          data={CLOSING_DATE_OPTIONS}
          value={closingDate}
          onChange={setClosingDate}
          placeholder="Select closing date"
          rightIcon={
            <VectorIcon
              type="Feather"
              name="calendar"
              size={wp(4.8)}
              color={COLORS.darkText}
            />
          }
        />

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
          containerStyle={styles.publishBtnContainer}
        />
      </ScrollView>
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
    paddingTop: hp(0.8),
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
});
