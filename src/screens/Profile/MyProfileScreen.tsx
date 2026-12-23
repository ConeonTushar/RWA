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
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import {
  ProfileDetailRow,
  ProfileScreenHeader,
} from '../../components/profile';
import VectorIcon from '../../components/elements/VectorIcon';
import { SCREENPARAMS } from '../../navigations/types';
import { PROFILE_SCREEN } from '../../navigations/url';
import { useAppDispatch, useAppSelector } from '../../stores/hooks';
import { fetchProfile, fetchRoles } from '../Onboarding/Services/Auth.slices';
import {
  selectAuthMobile,
  selectProfile,
  selectProfileLoading,
  selectRoles,
} from '../Onboarding/Services/Auth.selector';

const MyProfileScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<SCREENPARAMS>>();
  const dispatch = useAppDispatch();
  const profile = useAppSelector(selectProfile);
  const profileLoading = useAppSelector(selectProfileLoading);
  const roles = useAppSelector(selectRoles);
  const authMobile = useAppSelector(selectAuthMobile);

  useEffect(() => {
    dispatch(fetchProfile());
    if (roles.length === 0) {
      dispatch(fetchRoles());
    }
  }, [dispatch, roles.length]);

  const designation = useMemo(() => {
    if (!profile?.role) {
      return '-';
    }
    const normalized = String(profile.role).trim().toLowerCase();
    const matched = roles.find(
      item =>
        item.id === profile.role ||
        String(item.id) === String(profile.role) ||
        item.roleCode.toLowerCase() === normalized ||
        item.roleName.toLowerCase() === normalized,
    );
    return matched?.roleName || String(profile.role);
  }, [profile?.role, roles]);

  const displayName = profile?.fullName || '-';
  const mobileNumber = profile?.mobile || authMobile || '-';
  const emailAddress = profile?.email || '-';

  return (
    <View style={styles.screen}>
      <ProfileScreenHeader
        title="My Profile"
        onBackPress={() => navigation.goBack()}
        onEditPress={() =>
          navigation.navigate(PROFILE_SCREEN, { fromProfile: true })
        }
      />

      {profileLoading && !profile ? (
        <View style={styles.loaderBox}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.profileCenter}>
            <View style={styles.avatarWrapper}>
              {profile?.profileImage ? (
                <Image
                  source={{ uri: profile.profileImage }}
                  style={styles.avatarImage}
                />
              ) : (
                <View style={styles.avatarFallback}>
                  <VectorIcon
                    type="Feather"
                    name="user"
                    size={wp(11)}
                    color={COLORS.textSecondary}
                  />
                </View>
              )}
            </View>
            <Text style={styles.nameText}>{displayName}</Text>
          </View>

          <View style={styles.rowsContainer}>
            <ProfileDetailRow label="Mobile number" value={mobileNumber} />
            <ProfileDetailRow label="Email address" value={emailAddress} />
            <ProfileDetailRow label="Designation" value={designation} />
          </View>
        </ScrollView>
      )}
    </View>
  );
};

export default MyProfileScreen;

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
  },
  profileCenter: {
    alignItems: 'center',
    marginTop: hp(2.4),
    marginBottom: hp(3.4),
  },
  avatarWrapper: {
    width: wp(27),
    height: wp(27),
    borderRadius: wp(13.5),
    overflow: 'hidden',
    backgroundColor: COLORS.lightGrey,
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  avatarFallback: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    borderRadius: wp(13.5),
  },
  nameText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.l2,
    color: COLORS.darkText,
    marginTop: hp(1.8),
  },
  rowsContainer: {
    gap: hp(0.4),
  },
});
