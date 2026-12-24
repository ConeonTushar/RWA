import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import { ProfileScreenHeader } from '../../components/profile';
import VectorIcon from '../../components/elements/VectorIcon';
import { SCREENPARAMS } from '../../navigations/types';
import {
  DOCUMENTS_VERIFICATION_SCREEN,
  LOGIN_SCREEN,
  MY_PROFILE_SCREEN,
  NOTIFICATIONS_SCREEN,
  PROFILE_SOCIETY_STRUCTURE_SCREEN,
  SOCIETY_DETAILS_SCREEN,
} from '../../navigations/url';
import { useAppDispatch, useAppSelector } from '../../stores/hooks';
import {
  fetchOnboardingProgress,
  fetchProfile,
  fetchRoles,
  logout,
  logoutUser,
} from '../Onboarding/Services/Auth.slices';
import {
  selectOnboardingProgress,
  selectProfile,
  selectRoles,
  selectSocietyId,
} from '../Onboarding/Services/Auth.selector';
import { fetchSocietyDetails } from '../Onboarding/Register/Services/SocietyRegister.slices';
import { selectSocietyDetails } from '../Onboarding/Register/Services/SocietyRegister.selector';
import asyncStorageService from '../../services/asyncStorage';
import { RWA_USER_TOKEN_KEY } from '../../utils/constants';

interface ProfileMenuItem {
  id: string;
  label: string;
  iconName: string;
  onPress: () => void;
}

const ProfileHubScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<SCREENPARAMS>>();
  const dispatch = useAppDispatch();
  const profile = useAppSelector(selectProfile);
  const roles = useAppSelector(selectRoles);
  const onboardingProgress = useAppSelector(selectOnboardingProgress);
  const societyId = useAppSelector(selectSocietyId);
  const societyDetails = useAppSelector(selectSocietyDetails);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => {
    if (!profile) {
      dispatch(fetchProfile());
    }
    if (roles.length === 0) {
      dispatch(fetchRoles());
    }
    if (!onboardingProgress) {
      dispatch(fetchOnboardingProgress());
    }
    if (!societyDetails && societyId) {
      dispatch(fetchSocietyDetails(societyId));
    }
  }, [
    dispatch,
    onboardingProgress,
    profile,
    roles.length,
    societyDetails,
    societyId,
  ]);

  const roleLabel = useMemo(() => {
    if (!profile?.role) {
      return 'Admin';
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
  const societyName = societyDetails?.societyName || '-';

  const accountItems: ProfileMenuItem[] = [
    {
      id: 'my-profile',
      label: 'My Profile',
      iconName: 'user',
      onPress: () => navigation.navigate(MY_PROFILE_SCREEN),
    },
    {
      id: 'society-details',
      label: 'Society Details',
      iconName: 'home',
      onPress: () => navigation.navigate(SOCIETY_DETAILS_SCREEN),
    },
    {
      id: 'society-structure',
      label: 'Society Structure',
      iconName: 'layers',
      onPress: () => navigation.navigate(PROFILE_SOCIETY_STRUCTURE_SCREEN),
    },
    {
      id: 'documents-verification',
      label: 'Documents & Verification',
      iconName: 'file-text',
      onPress: () => navigation.navigate(DOCUMENTS_VERIFICATION_SCREEN),
    },
  ];

  const preferenceItems: ProfileMenuItem[] = [
    {
      id: 'notifications',
      label: 'Notifications',
      iconName: 'bell',
      onPress: () => navigation.navigate(NOTIFICATIONS_SCREEN),
    },
    {
      id: 'privacy-security',
      label: 'Privacy & Security',
      iconName: 'shield',
      onPress: () =>
        Alert.alert(
          'Privacy & Security',
          'Privacy & Security settings will be available soon.',
        ),
    },
    {
      id: 'help-support',
      label: 'Help & Support',
      iconName: 'help-circle',
      onPress: () =>
        Alert.alert(
          'Help & Support',
          'Contact society support at support@rwaadmin.app.',
        ),
    },
    {
      id: 'about-app',
      label: 'About the App',
      iconName: 'info',
      onPress: () =>
        Alert.alert('About the App', 'RWA Society Admin App • Version 1.0.0'),
    },
  ];

  const performLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await dispatch(logoutUser());
    } catch {
      // Proceed with local token cleanup even if logout API fails
    } finally {
      await asyncStorageService.removeItem(RWA_USER_TOKEN_KEY);
      dispatch(logout());
      setIsLoggingOut(false);
      const rootNavigation = navigation.getParent() ?? navigation;
      rootNavigation.reset({
        index: 0,
        routes: [{ name: LOGIN_SCREEN }],
      });
    }
  };

  const handleLogoutPress = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: performLogout,
      },
    ]);
  };

  const renderMenuRow = (item: ProfileMenuItem) => (
    <TouchableOpacity
      key={item.id}
      activeOpacity={0.7}
      onPress={item.onPress}
      style={styles.menuRow}
    >
      <View style={styles.menuLeft}>
        <View style={styles.menuIconCircle}>
          <VectorIcon
            type="Feather"
            name={item.iconName}
            size={wp(4.2)}
            color={COLORS.darkText}
          />
        </View>
        <Text style={styles.menuLabel}>{item.label}</Text>
      </View>
      <VectorIcon
        type="Feather"
        name="chevron-right"
        size={wp(4.6)}
        color={COLORS.darkText}
      />
    </TouchableOpacity>
  );

  return (
    <View style={styles.screen}>
      <ProfileScreenHeader
        title="Profile"
        onBackPress={() => navigation.goBack()}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <TouchableOpacity
          activeOpacity={0.75}
          onPress={() => navigation.navigate(MY_PROFILE_SCREEN)}
          style={styles.profileSummaryRow}
        >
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
                  size={wp(7.5)}
                  color={COLORS.textSecondary}
                />
              </View>
            )}
          </View>

          <View style={styles.profileInfo}>
            <Text style={styles.profileName} numberOfLines={1}>
              {displayName}
            </Text>
            <Text style={styles.profileSubtitle} numberOfLines={1}>
              {roleLabel} · {societyName}
            </Text>
          </View>

          <VectorIcon
            type="Feather"
            name="chevron-right"
            size={wp(4.8)}
            color={COLORS.darkText}
          />
        </TouchableOpacity>

        <View style={styles.dashedDivider} />

        <View style={styles.menuGroup}>
          {accountItems.map(renderMenuRow)}
        </View>

        <Text style={styles.sectionHeader}>PREFERENCES & SUPPORT</Text>

        <View style={styles.menuGroup}>
          {preferenceItems.map(renderMenuRow)}
        </View>

        <TouchableOpacity
          activeOpacity={0.7}
          onPress={handleLogoutPress}
          disabled={isLoggingOut}
          style={styles.logoutRow}
        >
          <View style={styles.menuLeft}>
            <View style={[styles.menuIconCircle, styles.logoutIconCircle]}>
              {isLoggingOut ? (
                <ActivityIndicator size="small" color={COLORS.red} />
              ) : (
                <VectorIcon
                  type="Feather"
                  name="log-out"
                  size={wp(4.2)}
                  color={COLORS.red}
                />
              )}
            </View>
            <Text style={styles.logoutLabel}>Logout</Text>
          </View>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

export default ProfileHubScreen;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  scrollContent: {
    paddingHorizontal: wp(5),
    paddingBottom: hp(5),
  },
  profileSummaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: hp(1.4),
  },
  avatarWrapper: {
    width: wp(17),
    height: wp(17),
    borderRadius: wp(8.5),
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
    borderRadius: wp(8.5),
  },
  profileInfo: {
    flex: 1,
    marginLeft: wp(3.8),
    marginRight: wp(2),
  },
  profileName: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.l2,
    color: COLORS.darkText,
  },
  profileSubtitle: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.minTiny,
    color: COLORS.textSecondary,
    marginTop: hp(0.35),
  },
  dashedDivider: {
    borderBottomWidth: 1,
    borderStyle: 'dashed',
    borderColor: COLORS.dashedBorder,
    marginVertical: hp(2),
  },
  menuGroup: {
    gap: hp(0.4),
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: hp(1.5),
  },
  menuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    paddingRight: wp(3),
  },
  menuIconCircle: {
    width: wp(7.5),
    height: wp(7.5),
    borderRadius: wp(3.75),
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: wp(3.2),
  },
  menuLabel: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.minSmall,
    color: COLORS.darkText,
  },
  sectionHeader: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
    letterSpacing: 0.8,
    marginTop: hp(2.8),
    marginBottom: hp(1),
  },
  logoutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: hp(1.6),
    marginTop: hp(2.2),
  },
  logoutIconCircle: {
    borderColor: COLORS.badgeUrgentBg,
    backgroundColor: COLORS.badgeUrgentBg,
  },
  logoutLabel: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.minSmall,
    color: COLORS.red,
  },
});
