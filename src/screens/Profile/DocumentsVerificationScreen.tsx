import React, { useEffect, useMemo } from 'react';
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  View,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import { ProfileScreenHeader } from '../../components/profile';
import { useAppDispatch, useAppSelector } from '../../stores/hooks';
import { selectSocietyId } from '../Onboarding/Services/Auth.selector';
import { fetchSocietyDocuments } from '../Onboarding/Register/Services/SocietyRegister.slices';
import {
  selectFetchingSocietyDocuments,
  selectSocietyDocuments,
} from '../Onboarding/Register/Services/SocietyRegister.selector';

interface DocumentRowItem {
  id: string;
  title: string;
  fileName: string;
  verifiedDateText: string;
  statusLabel: string;
  isVerified: boolean;
  previewUrl?: string | null;
}

const extractFileName = (url: string | null | undefined, fallback: string) => {
  if (!url) return fallback;
  const cleanUrl = url.split('?')[0];
  const segment = cleanUrl.split('/').pop();
  return segment || fallback;
};

const formatDateLabel = (dateStr?: string) => {
  if (!dateStr) return '';
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return '';
  return parsed.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const DocumentsVerificationScreen: React.FC = () => {
  const navigation = useNavigation();
  const dispatch = useAppDispatch();
  const societyId = useAppSelector(selectSocietyId);
  const documents = useAppSelector(selectSocietyDocuments);
  const fetchingDocuments = useAppSelector(selectFetchingSocietyDocuments);

  useEffect(() => {
    if (societyId) {
      dispatch(fetchSocietyDocuments(societyId));
    }
  }, [dispatch, societyId]);

  const items = useMemo<DocumentRowItem[]>(() => {
    const statusRaw = (
      documents?.verificationStatus || 'PENDING'
    ).toLowerCase();
    const isRejected = statusRaw === 'rejected';
    const isPending = statusRaw === 'pending';
    const statusLabel = isRejected
      ? 'Rejected'
      : isPending
      ? 'Pending'
      : 'Verified';
    const isVerified = !isRejected && !isPending;
    const dateLabel = formatDateLabel(
      documents?.updatedAt || documents?.createdAt,
    );
    const datePrefix = isVerified ? 'Verified On' : 'Uploaded On';
    const verifiedDateText = dateLabel
      ? `${datePrefix} ${dateLabel}`
      : statusLabel;

    return [
      {
        id: 'reg-cert',
        title: 'Society Registration Certificate',
        fileName: extractFileName(
          documents?.registrationCertificate,
          'Not uploaded',
        ),
        verifiedDateText,
        statusLabel,
        isVerified,
        previewUrl: documents?.registrationCertificate,
      },
      {
        id: 'bylaws',
        title: 'Society Bylaws',
        fileName: extractFileName(documents?.societyBylaws, 'Not uploaded'),
        verifiedDateText,
        statusLabel,
        isVerified,
        previewUrl: documents?.societyBylaws,
      },
      {
        id: 'admin-id',
        title: 'Admin ID Proof (Front & Back)',
        fileName: extractFileName(
          documents?.idProofFront || documents?.idProofBack,
          'Not uploaded',
        ),
        verifiedDateText,
        statusLabel,
        isVerified,
        previewUrl: documents?.idProofFront,
      },
    ];
  }, [documents]);

  const isImageFile = (url?: string | null) =>
    Boolean(url && /\.(png|jpe?g|webp|gif)(\?.*)?$/i.test(url));

  return (
    <View style={styles.screen}>
      <ProfileScreenHeader
        title="Documents & Verification"
        onBackPress={() => navigation.goBack()}
      />

      {fetchingDocuments && !documents ? (
        <View style={styles.loaderBox}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {items.map(doc => (
            <View key={doc.id} style={styles.docRow}>
              <View style={styles.thumbBox}>
                {isImageFile(doc.previewUrl) ? (
                  <Image
                    source={{ uri: doc.previewUrl! }}
                    style={styles.thumbImage}
                  />
                ) : null}
              </View>

              <View style={styles.docMeta}>
                <Text style={styles.docTitle} numberOfLines={2}>
                  {doc.title}
                </Text>
                {/* <Text style={styles.docFileName} numberOfLines={1}>
                  {doc.fileName}
                </Text> */}
                <Text style={styles.docDate}>{doc.verifiedDateText}</Text>
              </View>

              {/* <Text
                style={[
                  styles.statusText,
                  doc.isVerified ? styles.verifiedText : styles.pendingText,
                ]}
              >
                {doc.statusLabel}
              </Text> */}
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
};

export default DocumentsVerificationScreen;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  loaderBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    paddingHorizontal: wp(5),
    paddingBottom: hp(5),
    paddingTop: Platform.OS === 'ios' ? hp(2) : 0,
    gap: hp(2.6),
  },
  docRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  thumbBox: {
    width: wp(16),
    height: wp(16),
    borderRadius: wp(3.5),
    backgroundColor: COLORS.avatarBg,
    overflow: 'hidden',
  },
  thumbImage: {
    width: '100%',
    height: '100%',
  },
  docMeta: {
    flex: 1,
    marginLeft: wp(3.5),
    marginRight: wp(2.5),
  },
  docTitle: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
  },
  docFileName: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.tiny,
    color: COLORS.darkText,
    marginTop: hp(0.4),
  },
  docDate: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.minTiny,
    color: COLORS.textSecondary,
    marginTop: hp(0.35),
  },
  statusText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.tiny,
    marginTop: hp(0.3),
  },
  verifiedText: {
    color: COLORS.paymentSuccessStatusGreen,
  },
  pendingText: {
    color: COLORS.approvalAmberText,
  },
});
