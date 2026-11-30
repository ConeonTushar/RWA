import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import SubmitButton from '../../components/elements/SubmitButton';
import { NoticeHeader } from '../../components/notices';
import {
  CloseIncidentModal,
  IncidentItemData,
} from '../../components/incidents';
import { INCIDENT_DETAIL_SCREEN } from '../../navigations/url';
import { SCREENPARAMS } from '../../navigations/types';

const FALLBACK_INCIDENT: IncidentItemData = {
  id: 'inc-fallback',
  title: 'Unauthorised entry attempt',
  guardName: 'Amit Kumar',
  gate: 'Main Gate',
  timestamp: 'Today · 10:42 AM',
  detailTimestamp: 'Main Gate · Today, 10:42 AM',
  description:
    'A visitor attempted to enter without the required verification. The guard reported the incident for management review.',
  guardNotes: 'Visitor was asked to verify details before entry.',
  status: 'open',
};

const IncidentDetailScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<SCREENPARAMS>>();
  const route =
    useRoute<RouteProp<SCREENPARAMS, typeof INCIDENT_DETAIL_SCREEN>>();

  const incident = route.params?.incident ?? FALLBACK_INCIDENT;
  const [status, setStatus] = useState(incident.status);
  const [outcome, setOutcome] = useState(incident.outcome ?? '');
  const [isCloseModalVisible, setIsCloseModalVisible] = useState(false);

  const handleCloseIncident = (newOutcome: string, closeNote: string) => {
    setIsCloseModalVisible(false);
    setStatus('closed');
    setOutcome(newOutcome);
    route.params?.onCloseIncident?.(incident.id, newOutcome, closeNote);
    Alert.alert('Incident closed', 'The incident has been marked as closed.', [
      { text: 'OK', onPress: () => navigation.goBack() },
    ]);
  };

  return (
    <View style={styles.screen}>
      <View style={styles.headerWrapper}>
        <NoticeHeader
          title="Incident detail"
          onBackPress={() => navigation.goBack()}
        />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.titleText}>{incident.title}</Text>
        <Text style={styles.metaText}>{incident.detailTimestamp}</Text>
        <Text
          style={[
            styles.statusText,
            status === 'closed' ? styles.statusClosed : styles.statusOpen,
          ]}
        >
          {status === 'open' ? 'Open' : 'Closed'}
        </Text>

        <Text style={styles.sectionLabel}>Description</Text>
        <Text style={styles.bodyText}>{incident.description}</Text>

        <View style={styles.photosRow}>
          <View style={styles.photoPlaceholder} />
          <View style={styles.photoPlaceholder} />
        </View>

        <Text style={styles.sectionLabel}>Guard Notes</Text>
        <Text style={styles.bodyText}>{incident.guardNotes}</Text>

        {outcome ? (
          <>
            <Text style={styles.sectionLabel}>Outcome</Text>
            <Text style={styles.bodyText}>{outcome}</Text>
          </>
        ) : null}

        {status === 'open' ? (
          <SubmitButton
            title="Close with outcome"
            onPress={() => setIsCloseModalVisible(true)}
            containerStyle={styles.closeBtnContainer}
          />
        ) : null}
      </ScrollView>

      <CloseIncidentModal
        visible={isCloseModalVisible}
        onCloseIncident={handleCloseIncident}
        onDismiss={() => setIsCloseModalVisible(false)}
      />
    </View>
  );
};

export default IncidentDetailScreen;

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
    paddingTop: hp(1.2),
    paddingBottom: hp(4),
  },
  titleText: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.l2,
    color: COLORS.darkText,
  },
  metaText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.textSecondary,
    marginTop: hp(0.5),
  },
  statusText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    marginTop: hp(0.6),
    marginBottom: hp(2.4),
  },
  statusOpen: {
    color: COLORS.badgeUrgentText,
  },
  statusClosed: {
    color: COLORS.greenPrimary,
  },
  sectionLabel: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
    marginBottom: hp(0.8),
  },
  bodyText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
    lineHeight: FONTSIZE.small * 1.45,
    marginBottom: hp(2.2),
  },
  photosRow: {
    flexDirection: 'row',
    gap: wp(3),
    marginBottom: hp(2.8),
  },
  photoPlaceholder: {
    width: wp(20),
    height: wp(20),
    borderRadius: wp(3.5),
    backgroundColor: COLORS.avatarBg,
  },
  closeBtnContainer: {
    paddingTop: hp(2),
  },
});
