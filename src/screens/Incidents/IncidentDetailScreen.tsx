import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Platform,
} from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import SubmitButton from '../../components/elements/SubmitButton';
import VectorIcon from '../../components/elements/VectorIcon';
import { NoticeHeader } from '../../components/notices';
import { CloseIncidentModal } from '../../components/incidents';
import { INCIDENT_DETAIL_SCREEN } from '../../navigations/url';
import { SCREENPARAMS } from '../../navigations/types';
import { useAppDispatch, useAppSelector } from '../../stores/hooks';
import {
  selectClosingIncident,
  selectIncidentDetail,
  selectIncidentDetailError,
  selectIncidentDetailLoading,
} from './Services/IncidentsSelectors';
import {
  clearIncidentDetail,
  closeIncident,
  fetchIncidentDetail,
} from './Services/IncidentsSlices';
import { mapApiIncidentToItem } from './Services/incidentHelpers';
import { showToast } from '../../services/helper';

const IncidentDetailScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<SCREENPARAMS>>();
  const route =
    useRoute<RouteProp<SCREENPARAMS, typeof INCIDENT_DETAIL_SCREEN>>();
  const dispatch = useAppDispatch();

  const apiIncidentDetail = useAppSelector(selectIncidentDetail);
  const incidentDetailLoading = useAppSelector(selectIncidentDetailLoading);
  const incidentDetailError = useAppSelector(selectIncidentDetailError);
  const closingIncident = useAppSelector(selectClosingIncident);

  const [isCloseModalVisible, setIsCloseModalVisible] = useState(false);
  const [previewImageUrl, setPreviewImageUrl] = useState<string | null>(null);

  const routeIncident = route.params?.incident;
  const targetIncidentId = route.params?.incidentId ?? routeIncident?.id;

  const loadIncidentDetail = useCallback(() => {
    if (targetIncidentId) {
      dispatch(fetchIncidentDetail(targetIncidentId));
    }
  }, [dispatch, targetIncidentId]);

  useEffect(() => {
    loadIncidentDetail();
    return () => {
      dispatch(clearIncidentDetail());
    };
  }, [dispatch, loadIncidentDetail]);

  const incident = useMemo(() => {
    if (apiIncidentDetail) {
      return mapApiIncidentToItem(apiIncidentDetail);
    }
    return routeIncident ?? null;
  }, [apiIncidentDetail, routeIncident]);

  const handleCloseIncident = async (newOutcome: string, closeNote: string) => {
    if (!incident) {
      return;
    }
    try {
      await dispatch(
        closeIncident({
          id: incident.id,
          outcome: newOutcome,
          note: closeNote,
        }),
      ).unwrap();

      setIsCloseModalVisible(false);
      route.params?.onCloseIncident?.(incident.id, newOutcome, closeNote);
      Alert.alert('Incident closed', 'The incident has been marked as closed.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error: any) {
      const message =
        typeof error === 'string'
          ? error
          : error?.message || 'Failed to close incident';
      showToast({
        type: 'error',
        title: message,
      });
    }
  };

  return (
    <View style={styles.screen}>
      <View style={styles.headerWrapper}>
        <NoticeHeader
          title="Incident detail"
          onBackPress={() => navigation.goBack()}
        />
      </View>

      {incidentDetailLoading && !incident ? (
        <View style={styles.centerState}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : incidentDetailError && !incident ? (
        <View style={styles.centerState}>
          <VectorIcon
            type="MaterialCommunityIcons"
            name="alert-circle-outline"
            size={wp(9)}
            color={COLORS.red}
          />
          <Text style={styles.errorText}>{incidentDetailError}</Text>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={loadIncidentDetail}
            style={styles.retryButton}
          >
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : !incident ? (
        <View style={styles.centerState}>
          <Text style={styles.errorText}>Incident not found.</Text>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.titleText}>{incident.title}</Text>
          <Text style={styles.metaText}>{incident.detailTimestamp}</Text>
          <Text
            style={[
              styles.statusText,
              incident.status === 'closed'
                ? styles.statusClosed
                : styles.statusOpen,
            ]}
          >
            {incident.status === 'open' ? 'Open' : 'Closed'}
          </Text>

          <Text style={styles.sectionLabel}>Description</Text>
          <Text style={styles.bodyText}>{incident.description || '-'}</Text>

          {incident.incidentImages && incident.incidentImages.length > 0 ? (
            <View style={styles.photosRow}>
              {incident.incidentImages.map((imageUrl, index) => (
                <TouchableOpacity
                  key={`${imageUrl}-${index}`}
                  activeOpacity={0.85}
                  onPress={() => setPreviewImageUrl(imageUrl)}
                >
                  <Image
                    source={{ uri: imageUrl }}
                    style={styles.photoItem}
                    resizeMode="cover"
                  />
                </TouchableOpacity>
              ))}
            </View>
          ) : null}

          <Text style={styles.sectionLabel}>Guard Notes</Text>
          <Text style={styles.bodyText}>{incident.guardNotes || '-'}</Text>

          {incident.outcome ? (
            <>
              <Text style={styles.sectionLabel}>Outcome</Text>
              <Text style={styles.bodyText}>{incident.outcome}</Text>
            </>
          ) : null}

          {incident.closeNote ? (
            <>
              <Text style={styles.sectionLabel}>Closing Note</Text>
              <Text style={styles.bodyText}>{incident.closeNote}</Text>
            </>
          ) : null}
        </ScrollView>
      )}

      {incident && incident.status === 'open' ? (
        <View style={styles.footerContainer}>
          <SubmitButton
            title="Close with outcome"
            onPress={() => setIsCloseModalVisible(true)}
            containerStyle={styles.closeBtnContainer}
          />
        </View>
      ) : null}

      <CloseIncidentModal
        visible={isCloseModalVisible}
        loading={closingIncident}
        onCloseIncident={handleCloseIncident}
        onDismiss={() => setIsCloseModalVisible(false)}
      />

      <Modal
        visible={Boolean(previewImageUrl)}
        transparent
        animationType="fade"
        onRequestClose={() => setPreviewImageUrl(null)}
      >
        <Pressable
          style={styles.previewBackdrop}
          onPress={() => setPreviewImageUrl(null)}
        >
          {previewImageUrl ? (
            <Image
              source={{ uri: previewImageUrl }}
              style={styles.previewImage}
              resizeMode="contain"
            />
          ) : null}
        </Pressable>
      </Modal>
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
    paddingTop: Platform.OS === 'ios' ? hp(0.8) : 0,
    backgroundColor: COLORS.white,
  },
  centerState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: wp(6),
  },
  errorText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: hp(1.2),
  },
  retryButton: {
    marginTop: hp(2),
    paddingHorizontal: wp(5),
    paddingVertical: hp(1),
    borderRadius: wp(4),
    backgroundColor: COLORS.primary,
  },
  retryText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.white,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: wp(5),
    paddingTop: hp(1.2),
    paddingBottom: hp(3),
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
    flexWrap: 'wrap',
    gap: wp(3),
    marginBottom: hp(2.8),
  },
  photoItem: {
    width: wp(20),
    height: wp(20),
    borderRadius: wp(3.5),
    backgroundColor: COLORS.avatarBg,
  },
  footerContainer: {
    paddingHorizontal: wp(5),
    paddingBottom: hp(2.5),
    paddingTop: hp(1),
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.cardBorder,
  },
  closeBtnContainer: {
    paddingTop: 0,
  },
  previewBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: wp(4),
  },
  previewImage: {
    width: '100%',
    height: '80%',
  },
});
