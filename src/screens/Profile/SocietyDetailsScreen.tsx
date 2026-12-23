import React, { useEffect, useMemo } from 'react';
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleProp,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ViewStyle,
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

interface SectionHeaderProps {
  title: string;
  onEditPress: () => void;
  containerStyle?: StyleProp<ViewStyle>;
}

const SectionHeader: React.FC<SectionHeaderProps> = ({
  title,
  onEditPress,
  containerStyle,
}) => (
  <View style={[styles.sectionHeaderRow, containerStyle]}>
    <Text style={styles.sectionHeaderText}>{title}</Text>
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityLabel={`Edit ${title}`}
      activeOpacity={0.8}
      onPress={onEditPress}
      style={styles.editBtn}
    >
      <Text style={styles.editBtnText}>Edit</Text>
    </TouchableOpacity>
  </View>
);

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
          <SectionHeader
            title="SOCIETY"
            onEditPress={() => {}}
            containerStyle={styles.firstSectionHeader}
          />

          <View style={styles.logoWrapper}>
            <View style={styles.societyLogoCircle}>
              {societyLogoUri ? (
                <Image
                  source={{ uri: societyLogoUri }}
                  style={styles.societyLogoImage}
                />
              ) : null}
            </View>
          </View>

          <View style={styles.rowsGroup}>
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

          <SectionHeader
            title="SOCIETY DETAILS"
            onEditPress={() => {}}
            containerStyle={styles.sectionHeaderSpacing}
          />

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
          </View>

          <SectionHeader
            title="SOCIETY ADDRESS"
            onEditPress={() => {}}
            containerStyle={styles.sectionHeaderSpacing}
          />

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
    paddingTop: hp(1.5),
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  firstSectionHeader: {
    marginBottom: hp(2),
  },
  sectionHeaderSpacing: {
    marginTop: hp(2.8),
    marginBottom: hp(1),
  },
  sectionHeaderText: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.tiny,
    color: COLORS.textSecondary,
    letterSpacing: 0.8,
  },
  editBtn: {
    backgroundColor: COLORS.darkBtn,
    paddingHorizontal: wp(4.8),
    paddingVertical: hp(0.75),
    borderRadius: wp(5),
  },
  editBtnText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.tiny,
    color: COLORS.white,
  },
  logoWrapper: {
    alignItems: 'center',
    marginBottom: hp(2.5),
  },
  societyLogoCircle: {
    width: wp(25),
    height: wp(25),
    borderRadius: wp(12.5),
    backgroundColor: COLORS.avatarBg,
    overflow: 'hidden',
  },
  societyLogoImage: {
    width: '100%',
    height: '100%',
  },
  rowsGroup: {
    gap: hp(0.2),
  },
});
