import React, { useEffect, useMemo } from 'react';
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import {
  ProfileDetailRow,
  ProfileScreenHeader,
} from '../../components/profile';
import { useAppDispatch, useAppSelector } from '../../stores/hooks';
import { selectSocietyId } from '../Onboarding/Services/Auth.selector';
import {
  fetchSocietyAddress,
  fetchSocietyDetails,
  fetchSocietyInfo,
} from '../Onboarding/Register/Services/SocietyRegister.slices';
import {
  selectFetchingSocietyDetails,
  selectSocietyAddress,
  selectSocietyDetails,
  selectSocietyInfo,
} from '../Onboarding/Register/Services/SocietyRegister.selector';

const SocietyDetailsScreen: React.FC = () => {
  const navigation = useNavigation();
  const dispatch = useAppDispatch();
  const societyId = useAppSelector(selectSocietyId);
  const societyDetails = useAppSelector(selectSocietyDetails);
  const societyAddress = useAppSelector(selectSocietyAddress);
  const societyInfo = useAppSelector(selectSocietyInfo);
  const fetchingDetails = useAppSelector(selectFetchingSocietyDetails);

  useEffect(() => {
    if (!societyId) return;
    dispatch(fetchSocietyDetails(societyId));
    dispatch(fetchSocietyAddress(societyId));
    dispatch(fetchSocietyInfo(societyId));
  }, [dispatch, societyId]);

  const societyName = societyDetails?.societyName || '-';
  const societyLogoUri = useMemo(() => {
    const firstImg = (societyInfo?.societyImages?.[0] ||
      societyInfo?.images?.[0]) as
      | string
      | { imageUrl?: string; url?: string }
      | undefined;
    if (!firstImg) return null;
    if (typeof firstImg === 'string') return firstImg;
    return firstImg.imageUrl || firstImg.url || null;
  }, [societyInfo?.images, societyInfo?.societyImages]);

  const officeTime = useMemo(() => {
    if (societyInfo?.officeOpenTime && societyInfo?.officeCloseTime) {
      return `${societyInfo.officeOpenTime} - ${societyInfo.officeCloseTime}`;
    }
    return '-';
  }, [societyInfo?.officeCloseTime, societyInfo?.officeOpenTime]);

  const addressLine = useMemo(() => {
    if (!societyAddress) {
      return '-';
    }
    return (
      [societyAddress.addressLine1, societyAddress.addressLine2]
        .filter(Boolean)
        .join(', ') || '-'
    );
  }, [societyAddress]);

  return (
    <View style={styles.screen}>
      <ProfileScreenHeader
        title="Society Details"
        onBackPress={() => navigation.goBack()}
        onEditPress={() => {}}
      />

      {fetchingDetails && !societyDetails ? (
        <View style={styles.loaderBox}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.societyBannerCard}>
            <View style={styles.societyLogoBox}>
              {societyLogoUri ? (
                <Image
                  source={{ uri: societyLogoUri }}
                  style={styles.societyLogoImage}
                />
              ) : null}
            </View>
            <Text style={styles.societyBannerTitle} numberOfLines={2}>
              {societyName}
            </Text>
          </View>

          <View style={styles.rowsGroup}>
            <ProfileDetailRow label="Society name" value={societyName} />
            <ProfileDetailRow
              label="Society Type"
              value={societyDetails?.societyType || '-'}
            />
            <ProfileDetailRow
              label="Registration Type"
              value={societyDetails?.registrationType || '-'}
            />
            <ProfileDetailRow
              label="Registration Authority"
              value={societyDetails?.registeringAuthority || '-'}
            />
            <ProfileDetailRow
              label="Registration Year"
              value={
                societyDetails?.formationYear
                  ? String(societyDetails.formationYear)
                  : '-'
              }
            />
            <ProfileDetailRow
              label="Official Contact"
              value={societyInfo?.officePhone || '-'}
            />
            <ProfileDetailRow
              label="Official Email"
              value={
                societyInfo?.officeEmail || societyInfo?.societyEmail || '-'
              }
            />
            <ProfileDetailRow label="Office Time" value={officeTime} />
          </View>

          <Text style={styles.sectionHeader}>SOCIETY ADDRESS</Text>

          <View style={styles.rowsGroup}>
            <ProfileDetailRow label="Address" value={addressLine} />
            <ProfileDetailRow
              label="City"
              value={societyAddress?.city || '-'}
            />
            <ProfileDetailRow
              label="State"
              value={societyAddress?.state || '-'}
            />
            <ProfileDetailRow
              label="PIN Code"
              value={societyAddress?.pincode || '-'}
            />
          </View>
        </ScrollView>
      )}
    </View>
  );
};

export default SocietyDetailsScreen;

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
    paddingTop: hp(2),
  },
  societyBannerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    borderRadius: wp(4.5),
    padding: wp(3.5),
    marginTop: hp(0.8),
    marginBottom: hp(2),
    backgroundColor: COLORS.white,
  },
  societyLogoBox: {
    width: wp(13),
    height: wp(13),
    borderRadius: wp(3),
    backgroundColor: COLORS.avatarBg,
    overflow: 'hidden',
  },
  societyLogoImage: {
    width: '100%',
    height: '100%',
  },
  societyBannerTitle: {
    flex: 1,
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.l1,
    color: COLORS.darkText,
    marginLeft: wp(3.5),
  },
  rowsGroup: {
    gap: hp(0.2),
  },
  sectionHeader: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
    letterSpacing: 0.8,
    marginTop: hp(2.6),
    marginBottom: hp(0.8),
  },
});
