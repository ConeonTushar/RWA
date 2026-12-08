import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import {
  ComplaintDetailHeader,
  ComplaintTicketSummary,
  FloatingLabelInput,
  NotifyResidentCard,
} from '../../components/complaints';
import VectorIcon from '../../components/elements/VectorIcon';
import { SCREENPARAMS } from '../../navigations/types';
import { ASSIGN_COMPLAINT_SCREEN } from '../../navigations/url';
import { useAppDispatch, useAppSelector } from '../../stores/hooks';
import {
  assignComplaint,
  fetchComplaintAssignees,
  fetchComplaints,
  fetchComplaintSummary,
} from './Services/ComplaintsSlices';
import {
  selectAssignComplaintLoading,
  selectComplaintAssignees,
  selectComplaintAssigneesLoading,
} from './Services/ComplaintsSelectors';
import DateTimePicker, {
  DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import { showToast } from '../../services/helper';

type RouteProps = RouteProp<SCREENPARAMS, typeof ASSIGN_COMPLAINT_SCREEN>;

const PRIORITY_OPTIONS = ['Low', 'Normal', 'High', 'Urgent'] as const;

const formatDueDateLabel = (date: Date): string =>
  date.toLocaleString(undefined, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

const AssignComplaintScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<RouteProps>();
  const dispatch = useAppDispatch();
  const item = route.params?.item;

  const assignees = useAppSelector(selectComplaintAssignees);
  const assigneesLoading = useAppSelector(selectComplaintAssigneesLoading);
  const assigning = useAppSelector(selectAssignComplaintLoading);

  useEffect(() => {
    dispatch(fetchComplaintAssignees());
  }, [dispatch]);

  const ticketId = item?.ticketId ?? '#CMP-1024';
  const title = item?.title ?? 'Lift not working';
  const subtitle = item
    ? `${item.category} · ${item.location} · Flat ${item.flat}`
    : 'Lift · Tower B · Flat B-302';
  const overdueLabel = item?.overdueLabel ?? '';

  const [assignee, setAssignee] = useState('');
  const [selectedAssigneeId, setSelectedAssigneeId] = useState<number | null>(
    null,
  );
  const [showAssigneeList, setShowAssigneeList] = useState(false);
  const [priority, setPriority] = useState<string>('Normal');
  const [dueDate, setDueDate] = useState<Date | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [pickerMode, setPickerMode] = useState<'date' | 'time'>('date');
  const [note, setNote] = useState('');
  const [notifyResident, setNotifyResident] = useState(true);

  const filteredAssignees = useMemo(() => {
    const query = assignee.trim().toLowerCase();
    if (!query) return assignees;
    return assignees.filter(
      person =>
        person.name.toLowerCase().includes(query) ||
        (person.department && person.department.toLowerCase().includes(query)),
    );
  }, [assignee, assignees]);

  const handleOpenDuePicker = () => {
    setPickerMode('date');
    setShowDatePicker(true);
  };

  const handleDateChange = (
    event: DateTimePickerEvent,
    selectedDate?: Date,
  ) => {
    if (Platform.OS === 'android') {
      if (event.type === 'dismissed') {
        setShowDatePicker(false);
        return;
      }
      if (selectedDate) {
        if (pickerMode === 'date') {
          const next = new Date(selectedDate);
          if (dueDate) {
            next.setHours(dueDate.getHours(), dueDate.getMinutes(), 0, 0);
          }
          setDueDate(next);
          setPickerMode('time');
        } else {
          const base = dueDate ? new Date(dueDate) : new Date();
          base.setHours(selectedDate.getHours(), selectedDate.getMinutes(), 0, 0);
          setDueDate(base);
          setShowDatePicker(false);
        }
      }
      return;
    }

    if (selectedDate) {
      setDueDate(selectedDate);
    }
  };

  const handleAssign = async () => {
    if (assigning) return;

    const assignedToValue = selectedAssigneeId ?? assignee.trim();
    if (!assignedToValue) {
      showToast({
        type: 'error',
        title: 'Please select an assignee',
      });
      return;
    }

    if (!item?.id) {
      showToast({
        type: 'error',
        title: 'Complaint ID is missing',
      });
      return;
    }

    try {
      const result = await dispatch(
        assignComplaint({
          complaintId: item.id,
          assignedTo: assignedToValue,
          priority: priority.toLowerCase(),
          dueBy: dueDate ? dueDate.toISOString() : undefined,
          note: note.trim() || undefined,
          notifyResident,
        }),
      ).unwrap();

      showToast({
        type: 'success',
        title: result?.message || 'Complaint assigned successfully',
      });
      dispatch(fetchComplaintSummary(item.id));
      dispatch(fetchComplaints({ page: 1, limit: 10 }));
      navigation.goBack();
    } catch (err: any) {
      showToast({
        type: 'error',
        title: typeof err === 'string' ? err : 'Failed to assign complaint',
      });
    }
  };

  return (
    <View style={styles.screen}>
      <StatusBar
        barStyle="dark-content"
        {...(Platform.OS === 'android'
          ? { backgroundColor: COLORS.white }
          : {})}
      />

      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? hp(2) : 0}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
        <ComplaintDetailHeader
          title="Assign complaint"
          onBackPress={() => navigation.goBack()}
        />

        <ComplaintTicketSummary
          ticketId={ticketId}
          title={title}
          subtitle={subtitle}
          statusText={overdueLabel}
          statusColor={COLORS.badgeUrgentText}
          containerStyle={styles.summarySpacing}
        />

        {/* Assign To* */}
        <Text style={styles.fieldLabel}>Assign To*</Text>
        <View style={styles.pillInput}>
          <VectorIcon
            type="Feather"
            name="search"
            size={wp(4.8)}
            color={COLORS.textSecondary}
          />
          <TextInput
            style={styles.pillTextInput}
            placeholder="Select person or vendor"
            placeholderTextColor={COLORS.placeholder}
            value={assignee}
            onChangeText={(text) => {
              setAssignee(text);
              setSelectedAssigneeId(null);
              if (!showAssigneeList) {
                setShowAssigneeList(true);
              }
            }}
            onFocus={() => setShowAssigneeList(true)}
          />
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => setShowAssigneeList((prev) => !prev)}
          >
            <VectorIcon
              type="Feather"
              name={showAssigneeList ? 'chevron-up' : 'chevron-down'}
              size={wp(4.5)}
              color={COLORS.textSecondary}
            />
          </TouchableOpacity>
        </View>

        {showAssigneeList && (
          <View style={styles.dropdownBox}>
            {assigneesLoading && assignees.length === 0 ? (
              <View style={styles.dropdownRow}>
                <ActivityIndicator size="small" color={COLORS.primary} />
              </View>
            ) : filteredAssignees.length > 0 ? (
              filteredAssignees.map((person) => (
                <TouchableOpacity
                  key={person.id}
                  activeOpacity={0.7}
                  onPress={() => {
                    setAssignee(person.name);
                    setSelectedAssigneeId(person.id);
                    setShowAssigneeList(false);
                  }}
                  style={styles.dropdownRow}
                >
                  <Text style={styles.dropdownText}>{person.name}</Text>
                  {person.department ? (
                    <Text style={styles.dropdownSubText}>
                      {person.department}
                    </Text>
                  ) : null}
                </TouchableOpacity>
              ))
            ) : (
              <View style={styles.dropdownRow}>
                <Text style={styles.dropdownSubText}>No assignees found</Text>
              </View>
            )}
          </View>
        )}

        {/* Priority* */}
        <Text style={styles.fieldLabel}>Priority*</Text>
        <View style={styles.priorityRow}>
          {PRIORITY_OPTIONS.map((option) => {
            const isActive = priority === option;
            return (
              <TouchableOpacity
                key={option}
                activeOpacity={0.75}
                onPress={() => setPriority(option)}
                style={[
                  styles.priorityChip,
                  isActive ? styles.priorityChipActive : styles.priorityChipInactive,
                ]}
              >
                <Text
                  style={[
                    styles.priorityText,
                    isActive
                      ? styles.priorityTextActive
                      : styles.priorityTextInactive,
                  ]}
                >
                  {option}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Due By* */}
        <Text style={styles.fieldLabel}>Due By*</Text>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={handleOpenDuePicker}
          style={styles.pillInput}
        >
          <Text
            style={[
              styles.pillPlaceholderText,
              dueDate ? styles.pillValueText : undefined,
            ]}
          >
            {dueDate ? formatDueDateLabel(dueDate) : 'Select due date'}
          </Text>
          <VectorIcon
            type="Feather"
            name="calendar"
            size={wp(4.8)}
            color={COLORS.textSecondary}
          />
        </TouchableOpacity>

        {showDatePicker && Platform.OS === 'ios' && (
          <View style={styles.iosPickerCard}>
            <View style={styles.iosPickerHeader}>
              <Text style={styles.iosPickerTitle}>Select due date & time</Text>
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => {
                  if (!dueDate) setDueDate(new Date());
                  setShowDatePicker(false);
                }}
              >
                <Text style={styles.iosPickerDone}>Done</Text>
              </TouchableOpacity>
            </View>
            <DateTimePicker
              value={dueDate ?? new Date()}
              mode="datetime"
              display="spinner"
              minimumDate={new Date()}
              onChange={handleDateChange}
            />
          </View>
        )}

        {showDatePicker && Platform.OS === 'android' && (
          <DateTimePicker
            value={dueDate ?? new Date()}
            mode={pickerMode}
            minimumDate={pickerMode === 'date' ? new Date() : undefined}
            onChange={handleDateChange}
          />
        )}

        {/* Note to assignee */}
        <FloatingLabelInput
          label="Note to assignee"
          value={note}
          onChangeText={setNote}
          placeholder="What needs to be done"
          multiline
          containerStyle={styles.noteSpacing}
        />

        {/* Notify the resident */}
        <NotifyResidentCard
          enabled={notifyResident}
          onToggle={() => setNotifyResident((prev) => !prev)}
          containerStyle={styles.notifySpacing}
        />

        {/* Assign CTA */}
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Assign"
          activeOpacity={0.8}
          disabled={assigning}
          onPress={handleAssign}
          style={[styles.primaryBtn, assigning && styles.primaryBtnDisabled]}
        >
          {assigning ? (
            <ActivityIndicator size="small" color={COLORS.white} />
          ) : (
            <Text style={styles.primaryBtnText}>Assign</Text>
          )}
        </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

export default AssignComplaintScreen;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: wp(5),
    paddingBottom: hp(5),
  },
  summarySpacing: {
    marginTop: hp(1.2),
    marginBottom: hp(1.2),
  },
  fieldLabel: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.tiny,
    color: COLORS.darkText,
    marginTop: hp(2),
    marginBottom: hp(1),
  },
  pillInput: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: hp(6),
    borderRadius: wp(8),
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    paddingHorizontal: wp(4.5),
    backgroundColor: COLORS.white,
  },
  pillTextInput: {
    flex: 1,
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
    marginLeft: wp(2.5),
    paddingVertical: 0,
  },
  pillPlaceholderText: {
    flex: 1,
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.placeholder,
  },
  pillValueText: {
    color: COLORS.darkText,
  },
  dropdownBox: {
    marginTop: hp(0.8),
    borderRadius: wp(3.5),
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    backgroundColor: COLORS.white,
    overflow: 'hidden',
  },
  dropdownRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: wp(4),
    paddingVertical: hp(1.3),
    borderBottomWidth: 1,
    borderBottomColor: COLORS.lightGrey,
  },
  dropdownText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.tiny,
    color: COLORS.darkText,
  },
  dropdownSubText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
    textTransform: 'capitalize',
  },
  iosPickerCard: {
    marginTop: hp(0.8),
    borderRadius: wp(3.5),
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    backgroundColor: COLORS.white,
    overflow: 'hidden',
  },
  iosPickerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: wp(4),
    paddingVertical: hp(1.1),
    borderBottomWidth: 1,
    borderBottomColor: COLORS.lightGrey,
  },
  iosPickerTitle: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.tiny,
    color: COLORS.darkText,
  },
  iosPickerDone: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.tiny,
    color: COLORS.primary,
  },
  priorityRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: wp(2),
  },
  priorityChip: {
    flex: 1,
    height: hp(4.8),
    borderRadius: wp(6),
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  priorityChipActive: {
    backgroundColor: COLORS.approvalChipActiveBg,
    borderColor: COLORS.approvalChipActiveText,
  },
  priorityChipInactive: {
    backgroundColor: COLORS.white,
    borderColor: COLORS.cardBorder,
  },
  priorityText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
  },
  priorityTextActive: {
    color: COLORS.approvalChipActiveText,
    fontFamily: FONTS.MEDIUM_OUTFIT,
  },
  priorityTextInactive: {
    color: COLORS.textSecondary,
  },
  noteSpacing: {
    marginTop: hp(2.4),
  },
  notifySpacing: {
    marginTop: hp(2.4),
  },
  primaryBtn: {
    width: '100%',
    height: hp(5.8),
    borderRadius: wp(3.5),
    backgroundColor: COLORS.darkBtn,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: hp(3.5),
  },
  primaryBtnDisabled: {
    opacity: 0.65,
  },
  primaryBtnText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.white,
  },
});
