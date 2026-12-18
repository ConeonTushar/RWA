import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Platform,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StatusBar,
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
import VectorIcon from '../../components/elements/VectorIcon';
import { SCREENPARAMS } from '../../navigations/types';
import { SOS_MONITOR_SCREEN } from '../../navigations/url';
import { useAppDispatch, useAppSelector } from '../../stores/hooks';
import { showToast } from '../../services/helper';
import { selectSocietyId } from '../Onboarding/Services/Auth.selector';
import {
  selectSelectedSosAlert,
  selectSosAcknowledging,
  selectSosContacts,
  selectSosContactsLoading,
  selectSosDetailError,
  selectSosDetailLoading,
  selectSosUpdatingStatus,
} from './Services/SosSelectors';
import {
  acknowledgeSosAlert,
  clearSelectedSosAlert,
  fetchSosAlertDetail,
  fetchSosAlerts,
  fetchSosContacts,
  updateSosAlertStatus,
} from './Services/SosSlices';
import { SosAckStatus, SosResolutionStatus } from './Services/SosTypes';
import {
  dialPhoneNumber,
  formatAckStatusLabel,
  formatAlertStatusLabel,
  formatSosDateTime,
  formatSosTime,
  getAckBadgeColors,
  getAlertAckStatus,
  getAlertDescription,
  getAlertEmergencyType,
  getAlertFlatNumber,
  getAlertGuardResponseLabel,
  getAlertRawTime,
  getAlertResidentName,
  getAlertResidentPhone,
  getAlertResponseNote,
  getAlertSocietyName,
  getAlertStatus,
  getAlertStatusColors,
  getAlertTower,
  getContactName,
  getContactPhone,
  getContactSubtitle,
} from './Services/sosHelpers';

const ACK_OPTIONS: Array<{ value: SosAckStatus; label: string }> = [
  { value: 'acknowledged', label: 'Acknowledged' },
  { value: 'on_the_way', label: 'On the way' },
  { value: 'arrived', label: 'Arrived' },
  { value: 'declined', label: 'Declined' },
];

const RESOLUTION_OPTIONS: Array<{
  value: SosResolutionStatus;
  label: string;
}> = [
  { value: 'resolved', label: 'Resolved' },
  { value: 'cancelled', label: 'Cancelled' },
  { value: 'false_alarm', label: 'False alarm' },
];

const SosMonitorScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<SCREENPARAMS>>();
  const route =
    useRoute<RouteProp<SCREENPARAMS, typeof SOS_MONITOR_SCREEN>>();
  const dispatch = useAppDispatch();

  const societyId = useAppSelector(selectSocietyId);
  const selectedAlert = useAppSelector(selectSelectedSosAlert);
  const detailLoading = useAppSelector(selectSosDetailLoading);
  const detailError = useAppSelector(selectSosDetailError);
  const acknowledging = useAppSelector(selectSosAcknowledging);
  const updatingStatus = useAppSelector(selectSosUpdatingStatus);
  const contacts = useAppSelector(selectSosContacts);
  const contactsLoading = useAppSelector(selectSosContactsLoading);

  const routeAlertId = route.params?.alertId;
  const [resolvedAlertId, setResolvedAlertId] = useState<
    string | number | undefined
  >(routeAlertId);

  // Acknowledge modal state
  const [ackModalVisible, setAckModalVisible] = useState(false);
  const [selectedAckStatus, setSelectedAckStatus] =
    useState<SosAckStatus>('acknowledged');
  const [responseNote, setResponseNote] = useState('');

  // Status update modal state
  const [statusModalVisible, setStatusModalVisible] = useState(false);
  const [selectedResolution, setSelectedResolution] =
    useState<SosResolutionStatus>('resolved');
  const [statusReason, setStatusReason] = useState('');

  // Call picker modal state
  const [callModalVisible, setCallModalVisible] = useState(false);

  const loadAlertData = useCallback(async () => {
    if (routeAlertId) {
      setResolvedAlertId(routeAlertId);
      dispatch(fetchSosAlertDetail(routeAlertId));
      return;
    }

    try {
      const listResult = await dispatch(
        fetchSosAlerts({
          society_id: societyId,
          alert_status: 'active',
          page: 1,
          limit: 1,
        }),
      ).unwrap();

      const firstAlert = listResult.alerts[0];
      if (firstAlert?.id) {
        setResolvedAlertId(firstAlert.id);
        dispatch(fetchSosAlertDetail(firstAlert.id));
      }
    } catch {
      // Handled by slice error state
    }
  }, [dispatch, routeAlertId, societyId]);

  useEffect(() => {
    loadAlertData();
    return () => {
      dispatch(clearSelectedSosAlert());
    };
  }, [dispatch, loadAlertData]);

  useEffect(() => {
    const targetSocietyId =
      societyId || selectedAlert?.society_id || selectedAlert?.societyId;
    const memberId =
      selectedAlert?.raised_by_member_id ??
      selectedAlert?.member_id ??
      selectedAlert?.memberId;
    if (targetSocietyId) {
      dispatch(
        fetchSosContacts({
          society_id: targetSocietyId,
          ...(memberId ? { member_id: memberId } : {}),
        }),
      );
    }
  }, [
    dispatch,
    societyId,
    selectedAlert?.society_id,
    selectedAlert?.societyId,
    selectedAlert?.raised_by_member_id,
    selectedAlert?.member_id,
    selectedAlert?.memberId,
  ]);

  const alertStatus = useMemo(
    () => (selectedAlert ? getAlertStatus(selectedAlert) : 'active'),
    [selectedAlert],
  );
  const isActive = alertStatus === 'active';
  const statusColors = getAlertStatusColors(alertStatus);
  const ackStatus = useMemo(
    () => (selectedAlert ? getAlertAckStatus(selectedAlert) : ''),
    [selectedAlert],
  );
  const ackBadgeColors = getAckBadgeColors(ackStatus);
  const guardResponseLabel = useMemo(
    () =>
      selectedAlert
        ? getAlertGuardResponseLabel(selectedAlert)
        : 'Awaiting response',
    [selectedAlert],
  );
  const responseNoteText = useMemo(
    () =>
      selectedAlert
        ? getAlertResponseNote(selectedAlert) ||
          'No guard has acknowledged this alert yet.'
        : 'No guard has acknowledged this alert yet.',
    [selectedAlert],
  );

  const flatNumber = selectedAlert ? getAlertFlatNumber(selectedAlert) : '—';
  const residentName = selectedAlert
    ? getAlertResidentName(selectedAlert)
    : '—';
  const residentPhone = selectedAlert
    ? getAlertResidentPhone(selectedAlert)
    : '';
  const tower = selectedAlert ? getAlertTower(selectedAlert) : '—';
  const societyName = selectedAlert ? getAlertSocietyName(selectedAlert) : '';
  const emergencyType = selectedAlert
    ? getAlertEmergencyType(selectedAlert)
    : '';
  const emergencyDescription = selectedAlert
    ? getAlertDescription(selectedAlert)
    : '';
  const rawAlertTime = selectedAlert
    ? getAlertRawTime(selectedAlert)
    : undefined;
  const alertTime = formatSosTime(rawAlertTime);

  const bannerHeading =
    selectedAlert?.banner?.heading || formatAlertStatusLabel(alertStatus);
  const bannerTitle =
    selectedAlert?.banner?.title || `SOS from ${flatNumber}`;
  const bannerSubtitle =
    selectedAlert?.banner?.subtitle ||
    emergencyDescription ||
    'An emergency alert has been raised by a resident.';
  const bannerTime = formatSosTime(
    selectedAlert?.banner?.alert_time || rawAlertTime,
  );

  const responders = useMemo(
    () => selectedAlert?.responses || selectedAlert?.acknowledgements || [],
    [selectedAlert],
  );

  const guardAndRwaRecipients = useMemo(
    () => [
      ...(selectedAlert?.recipients?.guards || []),
      ...(selectedAlert?.recipients?.rwa || []),
    ],
    [selectedAlert],
  );

  const familyRecipients = useMemo(
    () => selectedAlert?.recipients?.family_members || [],
    [selectedAlert],
  );

  const displayContacts = useMemo(() => {
    if (contacts.length > 0) return contacts;
    return familyRecipients.map(member => ({
      id: member.id,
      name: member.recipient_name,
      mobile: member.recipient_mobile,
      relation: member.relation || member.recipient_role,
    }));
  }, [contacts, familyRecipients]);

  const timelineItems = useMemo(
    () => selectedAlert?.timeline || [],
    [selectedAlert],
  );

  const handleOpenAckModal = () => {
    const defaultNote =
      tower !== '—' && flatNumber !== '—'
        ? `Guard is heading to ${tower}, Flat ${flatNumber}`
        : '';
    setResponseNote(defaultNote);
    setSelectedAckStatus('acknowledged');
    setAckModalVisible(true);
  };

  const handleSubmitAcknowledge = async () => {
    const targetId = selectedAlert?.id ?? resolvedAlertId;
    if (!targetId) return;
    try {
      await dispatch(
        acknowledgeSosAlert({
          sosId: targetId,
          ack_status: selectedAckStatus,
          response_note: responseNote,
        }),
      ).unwrap();
      setAckModalVisible(false);
      showToast({
        type: 'success',
        title: 'SOS response updated',
      });
      dispatch(fetchSosAlertDetail(targetId));
    } catch (err: any) {
      showToast({
        type: 'error',
        title: typeof err === 'string' ? err : 'Failed to update response',
      });
    }
  };

  const handleOpenStatusModal = () => {
    setSelectedResolution('resolved');
    setStatusReason('Situation handled by security team');
    setStatusModalVisible(true);
  };

  const handleSubmitStatusUpdate = async () => {
    const targetId = selectedAlert?.id ?? resolvedAlertId;
    if (!targetId) return;
    try {
      await dispatch(
        updateSosAlertStatus({
          sosId: targetId,
          alert_status: selectedResolution,
          reason: statusReason,
        }),
      ).unwrap();
      setStatusModalVisible(false);
      showToast({
        type: 'success',
        title: `Alert marked as ${formatAlertStatusLabel(selectedResolution)}`,
      });
      dispatch(fetchSosAlertDetail(targetId));
    } catch (err: any) {
      showToast({
        type: 'error',
        title: typeof err === 'string' ? err : 'Failed to update SOS status',
      });
    }
  };

  const callableNumbers = useMemo(() => {
    const items: Array<{
      key: string;
      name: string;
      subtitle: string;
      phone: string;
    }> = [];
    const seen = new Set<string>();

    const addNumber = (
      key: string,
      name: string,
      subtitle: string,
      phone?: string,
    ) => {
      const cleaned = (phone || '').replace(/[^\d+]/g, '');
      if (!cleaned || seen.has(cleaned)) return;
      seen.add(cleaned);
      items.push({ key, name, subtitle, phone: (phone || '').trim() });
    };

    displayContacts.forEach((contact, idx) => {
      addNumber(
        `contact-${contact.id ?? idx}`,
        getContactName(contact),
        getContactSubtitle(contact),
        getContactPhone(contact),
      );
    });

    if (residentPhone) {
      addNumber('resident', residentName, 'Resident', residentPhone);
    }

    return items;
  }, [displayContacts, residentName, residentPhone]);

  const handleCallEmergencyContact = () => {
    if (callableNumbers.length === 0) {
      dialPhoneNumber('');
      return;
    }
    if (callableNumbers.length === 1) {
      dialPhoneNumber(callableNumbers[0].phone);
      return;
    }
    setCallModalVisible(true);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar
        barStyle="dark-content"
        {...(Platform.OS === 'android'
          ? { backgroundColor: COLORS.white }
          : {})}
      />

      {/* Top Header with Back Button and Title */}
      <View style={styles.header}>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => navigation.goBack()}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          style={styles.backButton}
        >
          <VectorIcon
            type="Feather"
            name="chevron-left"
            size={wp(5.5)}
            color={COLORS.darkText}
          />
          <Text style={styles.headerTitle}>SOS Monitor</Text>
        </TouchableOpacity>
      </View>

      {detailLoading && !selectedAlert ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={COLORS.sosRed} />
          <Text style={styles.loadingText}>Loading SOS alert details...</Text>
        </View>
      ) : !selectedAlert ? (
        <View style={styles.centerContainer}>
          <VectorIcon
            type="MaterialCommunityIcons"
            name="shield-check-outline"
            size={wp(12)}
            color={COLORS.mutedText}
          />
          <Text style={styles.emptyTitle}>
            {detailError ? 'Could not load alert' : 'No active SOS alert'}
          </Text>
          <Text style={styles.emptySubtitle}>
            {detailError || 'There is no active emergency alert right now.'}
          </Text>
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={loadAlertData}
            style={styles.retryButton}
          >
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl
              refreshing={detailLoading}
              onRefresh={loadAlertData}
              colors={[COLORS.sosRed]}
            />
          }
        >
          <View style={styles.mainContent}>
            {/* Emergency Status Card */}
            <View
              style={[
                styles.emergencyCard,
                { backgroundColor: statusColors.cardBg },
              ]}
            >
              <View style={styles.emergencyTopRow}>
                <View style={styles.emergencyStatusRow}>
                  <View style={styles.whiteDot} />
                  <Text style={styles.emergencyStatusText}>
                    {bannerHeading}
                  </Text>
                </View>
                <Text style={styles.emergencyTimeText}>{bannerTime}</Text>
              </View>

              <Text style={styles.emergencyTitle}>{bannerTitle}</Text>
              <Text style={styles.emergencySubtitle}>{bannerSubtitle}</Text>
            </View>

            {/* Section: Emergency Details */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Emergency Details</Text>

              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Flat number</Text>
                <Text style={styles.detailValue}>{flatNumber}</Text>
              </View>

              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Resident</Text>
                <Text style={styles.detailValue}>{residentName}</Text>
              </View>

              {residentPhone ? (
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Phone</Text>
                  <TouchableOpacity
                    onPress={() => dialPhoneNumber(residentPhone)}
                  >
                    <Text style={[styles.detailValue, styles.phoneLink]}>
                      {residentPhone}
                    </Text>
                  </TouchableOpacity>
                </View>
              ) : null}

              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Tower</Text>
                <Text style={styles.detailValue}>{tower}</Text>
              </View>

              {societyName ? (
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Society</Text>
                  <Text style={styles.detailValue}>{societyName}</Text>
                </View>
              ) : null}

              {emergencyType ? (
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Emergency type</Text>
                  <Text style={[styles.detailValue, styles.capitalizedText]}>
                    {emergencyType.replace(/_/g, ' ')}
                  </Text>
                </View>
              ) : null}

              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Alert time</Text>
                <Text style={styles.detailValue}>{alertTime}</Text>
              </View>

              {emergencyDescription ? (
                <View style={styles.descriptionBox}>
                  <Text style={styles.detailLabel}>Description</Text>
                  <Text style={styles.descriptionText}>
                    {emergencyDescription}
                  </Text>
                </View>
              ) : null}
            </View>

            {/* Section: Response Status */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Response Status</Text>

              <View style={styles.statusCard}>
                <View style={styles.statusCardTop}>
                  <Text style={styles.guardResponseTitle}>Guard response</Text>
                  <View
                    style={[
                      styles.awaitingBadge,
                      { backgroundColor: ackBadgeColors.bg },
                    ]}
                  >
                    <Text
                      style={[
                        styles.awaitingBadgeText,
                        { color: ackBadgeColors.text },
                      ]}
                    >
                      {guardResponseLabel}
                    </Text>
                  </View>
                </View>
                <Text style={styles.statusCardSubtitle}>
                  {responseNoteText}
                </Text>

                {guardAndRwaRecipients.length > 0 ? (
                  <View style={styles.respondersList}>
                    {guardAndRwaRecipients.map((recipient, idx) => {
                      const recAckStatus = recipient.ack_status || 'pending';
                      const recBadgeColors = getAckBadgeColors(recAckStatus);
                      const recSubtitle = [
                        recipient.relation,
                        recipient.recipient_mobile,
                      ]
                        .filter(Boolean)
                        .join(' · ');
                      return (
                        <View
                          key={String(recipient.id ?? idx)}
                          style={styles.recipientRow}
                        >
                          <View style={styles.recipientInfo}>
                            <Text style={styles.responderName}>
                              {recipient.recipient_name || 'Responder'}
                            </Text>
                            {recSubtitle ? (
                              <Text style={styles.responderMeta}>
                                {recSubtitle}
                              </Text>
                            ) : null}
                            {recipient.response_note ? (
                              <Text style={styles.responderNote}>
                                {recipient.response_note}
                              </Text>
                            ) : null}
                          </View>
                          <View style={styles.recipientActions}>
                            <View
                              style={[
                                styles.miniBadge,
                                { backgroundColor: recBadgeColors.bg },
                              ]}
                            >
                              <Text
                                style={[
                                  styles.miniBadgeText,
                                  { color: recBadgeColors.text },
                                ]}
                              >
                                {formatAckStatusLabel(recAckStatus)}
                              </Text>
                            </View>
                            {recipient.recipient_mobile ? (
                              <TouchableOpacity
                                activeOpacity={0.8}
                                onPress={() =>
                                  dialPhoneNumber(recipient.recipient_mobile)
                                }
                                style={styles.miniCallBtn}
                              >
                                <VectorIcon
                                  type="Feather"
                                  name="phone"
                                  size={wp(3.5)}
                                  color={COLORS.sosRed}
                                />
                              </TouchableOpacity>
                            ) : null}
                          </View>
                        </View>
                      );
                    })}
                  </View>
                ) : responders.length > 0 ? (
                  <View style={styles.respondersList}>
                    {responders.map((resp, idx) => {
                      const respName =
                        resp.actor_name ||
                        resp.responder_name ||
                        resp.responderName ||
                        resp.recipient_role ||
                        'Responder';
                      const respStatus = formatAckStatusLabel(
                        resp.ack_status || resp.ackStatus || '',
                      );
                      const respNote =
                        resp.response_note || resp.responseNote || '';
                      const respTime = formatSosDateTime(
                        resp.responded_at || resp.updated_at || resp.created_at,
                      );
                      return (
                        <View
                          key={String(resp.id ?? idx)}
                          style={styles.responderItem}
                        >
                          <View style={styles.responderTop}>
                            <Text style={styles.responderName}>{respName}</Text>
                            <Text style={styles.responderMeta}>
                              {respStatus} · {respTime}
                            </Text>
                          </View>
                          {respNote ? (
                            <Text style={styles.responderNote}>
                              {respNote}
                            </Text>
                          ) : null}
                        </View>
                      );
                    })}
                  </View>
                ) : null}
              </View>

              {isActive && (
                <View style={styles.actionRow}>
                  <TouchableOpacity
                    activeOpacity={0.85}
                    onPress={handleOpenAckModal}
                    style={[styles.secondaryActionBtn, styles.actionBtnHalf]}
                  >
                    <Text style={styles.secondaryActionBtnText}>
                      Respond / Ack
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    activeOpacity={0.85}
                    onPress={handleOpenStatusModal}
                    style={[styles.darkActionBtn, styles.actionBtnHalf]}
                  >
                    <Text style={styles.darkActionBtnText}>Update Status</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>

            {/* Section: Emergency Contacts */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Emergency Contacts</Text>
              {contactsLoading && displayContacts.length === 0 ? (
                <ActivityIndicator
                  size="small"
                  color={COLORS.sosRed}
                  style={styles.contactsLoader}
                />
              ) : displayContacts.length === 0 ? (
                <Text style={styles.noContactsText}>
                  No emergency contacts available.
                </Text>
              ) : (
                displayContacts.map((contact, idx) => {
                  const name = getContactName(contact);
                  const phone = getContactPhone(contact);
                  const subtitle = getContactSubtitle(contact);
                  return (
                    <View
                      key={String(contact.id ?? idx)}
                      style={styles.contactCard}
                    >
                      <View style={styles.contactInfo}>
                        <Text style={styles.contactName}>{name}</Text>
                        <Text style={styles.contactSub}>
                          {subtitle}
                          {phone ? ` · ${phone}` : ''}
                        </Text>
                      </View>
                      <TouchableOpacity
                        activeOpacity={0.8}
                        onPress={() => dialPhoneNumber(phone)}
                        style={styles.contactCallCircle}
                      >
                        <VectorIcon
                          type="Feather"
                          name="phone"
                          size={wp(4)}
                          color={COLORS.sosRed}
                        />
                      </TouchableOpacity>
                    </View>
                  );
                })
              )}
            </View>

            {/* Section: Timeline */}
            {timelineItems.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Timeline</Text>
                <View style={styles.statusCard}>
                  {timelineItems.map((item, idx) => {
                    const isLast = idx === timelineItems.length - 1;
                    const actionLabel = (item.action_type || 'update')
                      .replace(/_/g, ' ')
                      .replace(/^\w/, c => c.toUpperCase());
                    return (
                      <View
                        key={String(item.id ?? idx)}
                        style={[
                          styles.timelineItem,
                          isLast && styles.timelineItemLast,
                        ]}
                      >
                        <View style={styles.timelineDot} />
                        <View style={styles.timelineContent}>
                          <View style={styles.timelineHeader}>
                            <Text style={styles.timelineTitle}>
                              {actionLabel}
                              {item.actor_role
                                ? ` · ${item.actor_role.replace(/_/g, ' ')}`
                                : ''}
                            </Text>
                            <Text style={styles.timelineTime}>
                              {formatSosDateTime(item.created_at)}
                            </Text>
                          </View>
                          {item.remarks ? (
                            <Text style={styles.timelineRemarks}>
                              {item.remarks}
                            </Text>
                          ) : null}
                        </View>
                      </View>
                    );
                  })}
                </View>
              </View>
            )}
          </View>

          {/* Bottom Action Button: Call emergency contact */}
          <View style={styles.bottomSection}>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={handleCallEmergencyContact}
              style={styles.callButton}
            >
              <Text style={styles.callButtonText}>Call emergency contact</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      )}

      {/* Acknowledge / Respond Modal */}
      <Modal
        visible={ackModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setAckModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Respond to SOS</Text>
              <TouchableOpacity onPress={() => setAckModalVisible(false)}>
                <VectorIcon
                  type="Feather"
                  name="x"
                  size={wp(5.5)}
                  color={COLORS.darkText}
                />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalLabel}>Response status</Text>
            <View style={styles.chipRow}>
              {ACK_OPTIONS.map(opt => {
                const selected = selectedAckStatus === opt.value;
                return (
                  <TouchableOpacity
                    key={opt.value}
                    onPress={() => setSelectedAckStatus(opt.value)}
                    style={[styles.chip, selected && styles.chipSelected]}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        selected && styles.chipTextSelected,
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={styles.modalLabel}>Response note</Text>
            <TextInput
              value={responseNote}
              onChangeText={setResponseNote}
              placeholder="e.g. Guard is heading to Tower B, Flat B-204"
              placeholderTextColor={COLORS.placeholder}
              multiline
              style={styles.noteInput}
            />

            <TouchableOpacity
              activeOpacity={0.85}
              disabled={acknowledging}
              onPress={handleSubmitAcknowledge}
              style={styles.modalSubmitBtn}
            >
              {acknowledging ? (
                <ActivityIndicator size="small" color={COLORS.white} />
              ) : (
                <Text style={styles.modalSubmitBtnText}>Send Response</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Update SOS Status Modal */}
      <Modal
        visible={statusModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setStatusModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Update SOS Status</Text>
              <TouchableOpacity onPress={() => setStatusModalVisible(false)}>
                <VectorIcon
                  type="Feather"
                  name="x"
                  size={wp(5.5)}
                  color={COLORS.darkText}
                />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalLabel}>Select status</Text>
            <View style={styles.chipRow}>
              {RESOLUTION_OPTIONS.map(opt => {
                const selected = selectedResolution === opt.value;
                return (
                  <TouchableOpacity
                    key={opt.value}
                    onPress={() => setSelectedResolution(opt.value)}
                    style={[styles.chip, selected && styles.chipSelected]}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        selected && styles.chipTextSelected,
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={styles.modalLabel}>Reason</Text>
            <TextInput
              value={statusReason}
              onChangeText={setStatusReason}
              placeholder="e.g. Situation handled by security team"
              placeholderTextColor={COLORS.placeholder}
              multiline
              style={styles.noteInput}
            />

            <TouchableOpacity
              activeOpacity={0.85}
              disabled={updatingStatus}
              onPress={handleSubmitStatusUpdate}
              style={styles.modalSubmitBtn}
            >
              {updatingStatus ? (
                <ActivityIndicator size="small" color={COLORS.white} />
              ) : (
                <Text style={styles.modalSubmitBtnText}>Confirm Status</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
      {/* Call Emergency Contact Picker Modal */}
      <Modal
        visible={callModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setCallModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Call Emergency Contact</Text>
              <TouchableOpacity onPress={() => setCallModalVisible(false)}>
                <VectorIcon
                  type="Feather"
                  name="x"
                  size={wp(5.5)}
                  color={COLORS.darkText}
                />
              </TouchableOpacity>
            </View>

            {callableNumbers.map(item => (
              <TouchableOpacity
                key={item.key}
                activeOpacity={0.8}
                onPress={() => {
                  setCallModalVisible(false);
                  dialPhoneNumber(item.phone);
                }}
                style={styles.contactCard}
              >
                <View style={styles.contactInfo}>
                  <Text style={styles.contactName}>{item.name}</Text>
                  <Text style={styles.contactSub}>
                    {item.subtitle} · {item.phone}
                  </Text>
                </View>
                <View style={styles.contactCallCircle}>
                  <VectorIcon
                    type="Feather"
                    name="phone"
                    size={wp(4)}
                    color={COLORS.sosRed}
                  />
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

export default SosMonitorScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  header: {
    paddingHorizontal: wp(5),
    paddingTop: hp(1),
    paddingBottom: hp(1.5),
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerTitle: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.minSmall,
    color: COLORS.darkText,
    marginLeft: wp(1),
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: wp(8),
  },
  loadingText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.minTiny,
    color: COLORS.textSecondary,
    marginTop: hp(1.2),
  },
  emptyTitle: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
    marginTop: hp(1.5),
  },
  emptySubtitle: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.minTiny,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: hp(0.6),
  },
  retryButton: {
    marginTop: hp(2),
    paddingHorizontal: wp(6),
    paddingVertical: hp(1),
    borderRadius: 12,
    backgroundColor: COLORS.darkBtn,
  },
  retryButtonText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.minTiny,
    color: COLORS.white,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'space-between',
    paddingHorizontal: wp(5),
    paddingBottom: hp(3),
  },
  mainContent: {
    flex: 1,
  },
  emergencyCard: {
    backgroundColor: COLORS.sosRed,
    borderRadius: 18,
    paddingHorizontal: wp(5),
    paddingVertical: hp(2.4),
    marginTop: hp(0.5),
  },
  emergencyTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: hp(1.6),
  },
  emergencyStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  whiteDot: {
    width: wp(4.5),
    height: wp(4.5),
    borderRadius: wp(2.25),
    backgroundColor: COLORS.white,
    marginRight: wp(2),
  },
  emergencyStatusText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.white,
  },
  emergencyTimeText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.white,
  },
  emergencyTitle: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.white,
    marginBottom: hp(0.5),
  },
  emergencySubtitle: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.minTiny,
    color: COLORS.white,
    lineHeight: 16,
  },
  section: {
    marginTop: hp(3),
  },
  sectionTitle: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.tiny,
    color: COLORS.darkText,
    marginBottom: hp(1.5),
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: hp(1.5),
  },
  detailLabel: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.minTiny,
    color: COLORS.textSecondary,
  },
  detailValue: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.minTiny,
    color: COLORS.darkText,
  },
  phoneLink: {
    color: COLORS.secondary,
    textDecorationLine: 'underline',
  },
  capitalizedText: {
    textTransform: 'capitalize',
  },
  descriptionBox: {
    marginTop: hp(0.2),
    padding: wp(3.5),
    borderRadius: 12,
    backgroundColor: COLORS.badgeUrgentBg,
  },
  descriptionText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.minTiny,
    color: COLORS.darkText,
    marginTop: hp(0.4),
    lineHeight: 18,
  },
  statusCard: {
    borderWidth: 1,
    borderColor: COLORS.inputBorder,
    borderRadius: 16,
    paddingHorizontal: wp(4),
    paddingVertical: hp(1.8),
    backgroundColor: COLORS.white,
  },
  statusCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  guardResponseTitle: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.tiny,
    color: COLORS.darkText,
  },
  awaitingBadge: {
    backgroundColor: COLORS.badgeWarningBg,
    paddingHorizontal: wp(2.6),
    paddingVertical: hp(0.35),
    borderRadius: 12,
  },
  awaitingBadgeText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.vtiny,
    color: COLORS.badgeWarningText,
  },
  statusCardSubtitle: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.minTiny,
    color: COLORS.textSecondary,
    marginTop: hp(0.8),
  },
  respondersList: {
    marginTop: hp(1.4),
    paddingTop: hp(1.2),
    borderTopWidth: 1,
    borderTopColor: COLORS.statCardBorder,
  },
  responderItem: {
    marginBottom: hp(1),
  },
  responderTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  responderName: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.darkText,
  },
  responderMeta: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.vtiny,
    color: COLORS.textSecondary,
  },
  responderNote: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
    marginTop: hp(0.25),
  },
  recipientRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: hp(1.1),
  },
  recipientInfo: {
    flex: 1,
    paddingRight: wp(2.5),
  },
  recipientActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(2),
  },
  miniBadge: {
    paddingHorizontal: wp(2.2),
    paddingVertical: hp(0.3),
    borderRadius: 10,
  },
  miniBadgeText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.vtiny,
  },
  miniCallBtn: {
    width: wp(7.5),
    height: wp(7.5),
    borderRadius: wp(3.75),
    backgroundColor: COLORS.badgeUrgentBg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  timelineItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: hp(1.4),
  },
  timelineItemLast: {
    marginBottom: 0,
  },
  timelineDot: {
    width: wp(2.2),
    height: wp(2.2),
    borderRadius: wp(1.1),
    backgroundColor: COLORS.sosRed,
    marginTop: hp(0.6),
    marginRight: wp(3),
  },
  timelineContent: {
    flex: 1,
  },
  timelineHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  timelineTitle: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.darkText,
    textTransform: 'capitalize',
  },
  timelineTime: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.vtiny,
    color: COLORS.textSecondary,
  },
  timelineRemarks: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
    marginTop: hp(0.25),
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: hp(1.4),
    gap: wp(3),
  },
  actionBtnHalf: {
    flex: 1,
    height: hp(5),
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  secondaryActionBtn: {
    borderWidth: 1,
    borderColor: COLORS.darkBtn,
    backgroundColor: COLORS.white,
  },
  secondaryActionBtnText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.minTiny,
    color: COLORS.darkBtn,
  },
  darkActionBtn: {
    backgroundColor: COLORS.darkBtn,
  },
  darkActionBtnText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.minTiny,
    color: COLORS.white,
  },
  contactsLoader: {
    alignSelf: 'flex-start',
  },
  noContactsText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.minTiny,
    color: COLORS.textSecondary,
  },
  contactCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: COLORS.inputBorder,
    borderRadius: 14,
    paddingHorizontal: wp(4),
    paddingVertical: hp(1.3),
    marginBottom: hp(1),
    backgroundColor: COLORS.white,
  },
  contactInfo: {
    flex: 1,
    paddingRight: wp(3),
  },
  contactName: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.minTiny,
    color: COLORS.darkText,
  },
  contactSub: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
    marginTop: hp(0.2),
  },
  contactCallCircle: {
    width: wp(9),
    height: wp(9),
    borderRadius: wp(4.5),
    backgroundColor: COLORS.badgeUrgentBg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bottomSection: {
    marginTop: hp(3),
    width: '100%',
  },
  callButton: {
    backgroundColor: COLORS.sosRed,
    borderRadius: 14,
    height: hp(5.8),
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  callButtonText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.tiny,
    color: COLORS.white,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: wp(5),
    paddingTop: hp(2.2),
    paddingBottom: hp(4),
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: hp(2),
  },
  modalTitle: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
  },
  modalLabel: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.minTiny,
    color: COLORS.darkText,
    marginBottom: hp(1),
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: wp(2),
    marginBottom: hp(2),
  },
  chip: {
    paddingHorizontal: wp(3.5),
    paddingVertical: hp(0.8),
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.inputBorder,
    backgroundColor: COLORS.white,
  },
  chipSelected: {
    backgroundColor: COLORS.darkBtn,
    borderColor: COLORS.darkBtn,
  },
  chipText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
  },
  chipTextSelected: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    color: COLORS.white,
  },
  noteInput: {
    borderWidth: 1,
    borderColor: COLORS.inputBorder,
    borderRadius: 14,
    paddingHorizontal: wp(3.5),
    paddingVertical: hp(1.2),
    minHeight: hp(10),
    textAlignVertical: 'top',
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.minTiny,
    color: COLORS.darkText,
    marginBottom: hp(2.2),
  },
  modalSubmitBtn: {
    backgroundColor: COLORS.sosRed,
    borderRadius: 14,
    height: hp(5.6),
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalSubmitBtnText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.tiny,
    color: COLORS.white,
  },
});
