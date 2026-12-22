import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import {
  MoreHeader,
  MoreMenuItem,
  MoreSearchBar,
  MoreSection,
  MoreSectionData,
} from '../../components/more';
import VectorIcon from '../../components/elements/VectorIcon';
import {
  BLOCKLIST_SCREEN,
  DAILY_HELP_SCREEN,
  EMERGENCY_BROADCAST_SCREEN,
  EVENTS_SCREEN,
  GUARDS_SCREEN,
  INCIDENT_REPORTS_SCREEN,
  LOGIN_SCREEN,
  MODERATION_QUEUE_SCREEN,
  NOTICES_SCREEN,
  NOTIFICATIONS_SCREEN,
  POLLS_SCREEN,
  PROFILE_HUB_SCREEN,
  PROMOTION_BANNER_SCREEN,
  REPORTS_SUMMARY_SCREEN,
  RESIDENTS_DIRECTORY_SCREEN,
  SOS_ALERTS_LIST_SCREEN,
  VISITOR_LOG_SCREEN,
} from '../../navigations/url';
import { useAppDispatch, useAppSelector } from '../../stores/hooks';
import { fetchProfile, logout, logoutUser } from '../Onboarding/Services/Auth.slices';
import { selectProfile } from '../Onboarding/Services/Auth.selector';
import asyncStorageService from '../../services/asyncStorage';
import { RWA_USER_TOKEN_KEY } from '../../utils/constants';

const MORE_SECTIONS: MoreSectionData[] = [
  {
    id: 'communication',
    title: 'COMMUNICATION',
    items: [
      {
        id: 'notices',
        label: 'Notices',
        iconName: 'bullhorn-outline',
        iconType: 'MaterialCommunityIcons',
        route: NOTICES_SCREEN,
      },
      {
        id: 'emergency-alerts',
        label: 'Emergency Alerts',
        iconName: 'alert-circle-outline',
        iconType: 'MaterialCommunityIcons',
        route: EMERGENCY_BROADCAST_SCREEN,
      },
      {
        id: 'polls',
        label: 'Polls',
        iconName: 'poll',
        iconType: 'MaterialCommunityIcons',
        route: POLLS_SCREEN,
      },
      {
        id: 'events',
        label: 'Events',
        iconName: 'calendar-star',
        iconType: 'MaterialCommunityIcons',
        route: EVENTS_SCREEN,
      },
      {
        id: 'promotion-banner',
        label: 'Promotion Banner',
        iconName: 'image-outline',
        iconType: 'MaterialCommunityIcons',
        route: PROMOTION_BANNER_SCREEN,
      },
      // {
      //   id: 'moderation-queue',
      //   label: 'Moderation Queue',
      //   iconName: 'shield-check-outline',
      //   iconType: 'MaterialCommunityIcons',
      //   route: MODERATION_QUEUE_SCREEN,
      // },
    ],
  },
  {
    id: 'gate-security',
    title: 'GATE & SECURITY',
    items: [
      {
        id: 'visitors',
        label: 'Visitors',
        iconName: 'account-check-outline',
        iconType: 'MaterialCommunityIcons',
        route: VISITOR_LOG_SCREEN,
      },
      // {
      //   id: 'gate-passes',
      //   label: 'Gate Passes',
      //   iconName: 'badge-account-outline',
      //   iconType: 'MaterialCommunityIcons',
      // },
      // {
      //   id: 'delivery-logs',
      //   label: 'Delivery Logs',
      //   iconName: 'package-variant-closed',
      //   iconType: 'MaterialCommunityIcons',
      // },
      // {
      //   id: 'staff-entry',
      //   label: 'Staff Entry',
      //   iconName: 'card-account-details-outline',
      //   iconType: 'MaterialCommunityIcons',
      // },
      // {
      //   id: 'sos-monitor',
      //   label: 'SOS Monitor',
      //   iconName: 'shield-alert-outline',
      //   iconType: 'MaterialCommunityIcons',
      //   route: SOS_ALERTS_LIST_SCREEN,
      //   iconColor: COLORS.sosRed,
      // },
      // {
      //   id: 'vehicle-entry',
      //   label: 'Vehicle Entry',
      //   iconName: 'car-outline',
      //   iconType: 'MaterialCommunityIcons',
      // },
      {
        id: 'guards',
        label: 'Guards & Shifts',
        iconName: 'shield-account-outline',
        iconType: 'MaterialCommunityIcons',
        route: GUARDS_SCREEN,
      },
      // {
      //   id: 'cctv-logs',
      //   label: 'CCTV & Logs',
      //   iconName: 'cctv',
      //   iconType: 'MaterialCommunityIcons',
      // },
      {
        id: 'incident-reports',
        label: 'Incident Reports',
        iconName: 'alert-octagon-outline',
        iconType: 'MaterialCommunityIcons',
        route: INCIDENT_REPORTS_SCREEN,
      },
      {
        id: 'blocklist',
        label: 'Society Blocklist',
        iconName: 'account-cancel-outline',
        iconType: 'MaterialCommunityIcons',
        route: BLOCKLIST_SCREEN,
      },
      {
        id: 'daily-help',
        label: 'Daily Help',
        iconName: 'account-details-outline',
        iconType: 'MaterialCommunityIcons',
        route: DAILY_HELP_SCREEN,
      },
    ],
  },
  {
    id: 'society-assets',
    title: 'People and vendors',
    items: [
      {
        id: 'resident-directory',
        label: 'Resident Directory',
        iconName: 'account-group-outline',
        iconType: 'MaterialCommunityIcons',
        route: RESIDENTS_DIRECTORY_SCREEN,
      },
      // {
      //   id: 'flats-towers',
      //   label: 'Flats & Towers',
      //   iconName: 'office-building-outline',
      //   iconType: 'MaterialCommunityIcons',
      // },
      // {
      //   id: 'amenities',
      //   label: 'Amenities',
      //   iconName: 'swim',
      //   iconType: 'MaterialCommunityIcons',
      // },
      // {
      //   id: 'parking',
      //   label: 'Parking',
      //   iconName: 'parking',
      //   iconType: 'MaterialCommunityIcons',
      // },
      {
        id: 'vendors',
        label: 'Vendors',
        iconName: 'storefront-outline',
        iconType: 'MaterialCommunityIcons',
      },
      // {
      //   id: 'documents',
      //   label: 'Documents',
      //   iconName: 'file-document-outline',
      //   iconType: 'MaterialCommunityIcons',
      // },
      // {
      //   id: 'committee',
      //   label: 'Committee',
      //   iconName: 'account-tie-outline',
      //   iconType: 'MaterialCommunityIcons',
      // },
      // {
      //   id: 'asset-register',
      //   label: 'Asset Register',
      //   iconName: 'clipboard-list-outline',
      //   iconType: 'MaterialCommunityIcons',
      // },
      // {
      //   id: 'reports',
      //   label: 'Reports',
      //   iconName: 'chart-box-outline',
      //   iconType: 'MaterialCommunityIcons',
      //   route: REPORTS_SUMMARY_SCREEN,
      // },
    ],
  },
  // {
  //   id: 'system-support',
  //   title: 'SYSTEM & SUPPORT',
  //   items: [
  //     {
  //       id: 'society-settings',
  //       label: 'Society Settings',
  //       iconName: 'cog-outline',
  //       iconType: 'MaterialCommunityIcons',
  //     },
  //     {
  //       id: 'help-support',
  //       label: 'Help & Support',
  //       iconName: 'help-circle-outline',
  //       iconType: 'MaterialCommunityIcons',
  //     },
  //     {
  //       id: 'app-preferences',
  //       label: 'Preferences',
  //       iconName: 'tune-variant',
  //       iconType: 'MaterialCommunityIcons',
  //     },
  //   ],
  // },
];

const MoreScreen = () => {
  const navigation = useNavigation<any>();
  const dispatch = useAppDispatch();
  const profile = useAppSelector(selectProfile);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  useEffect(() => {
    if (!profile) {
      dispatch(fetchProfile());
    }
  }, [dispatch, profile]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const filteredSections = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) {
      return MORE_SECTIONS;
    }
    return MORE_SECTIONS.map(section => ({
      ...section,
      items: section.items.filter(item =>
        item.label.toLowerCase().includes(query),
      ),
    })).filter(section => section.items.length > 0);
  }, [searchQuery]);

  const handleToggleSearch = () => {
    setIsSearchOpen(prev => {
      if (prev) {
        setSearchQuery('');
      }
      return !prev;
    });
  };

  const handleItemPress = (item: MoreMenuItem) => {
    if (item.route) {
      navigation.navigate(item.route);
      return;
    }
    Alert.alert(item.label, `${item.label} module will be available soon.`);
  };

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

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <MoreHeader
          title="More"
          subtitle="All society tools & settings."
          hasUnreadNotification
          isSearchActive={isSearchOpen}
          onSearchPress={handleToggleSearch}
          onNotificationPress={() => navigation.navigate(NOTIFICATIONS_SCREEN)}
          onProfilePress={() => navigation.navigate(PROFILE_HUB_SCREEN)}
          profileImage={profile?.profileImage}
        />

        {isSearchOpen && (
          <MoreSearchBar value={searchQuery} onChangeText={setSearchQuery} />
        )}

        {filteredSections.length > 0 ? (
          filteredSections.map(section => (
            <MoreSection
              key={section.id}
              section={section}
              onItemPress={handleItemPress}
            />
          ))
        ) : (
          <View style={styles.emptyState}>
            <VectorIcon
              type="Feather"
              name="search"
              size={wp(8)}
              color={COLORS.mutedText}
            />
            <Text style={styles.emptyTitle}>No matching tools found</Text>
            <Text style={styles.emptySubtitle}>
              Try searching with a different keyword.
            </Text>
          </View>
        )}

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={handleLogoutPress}
          disabled={isLoggingOut}
          style={styles.logoutButton}
        >
          {isLoggingOut ? (
            <ActivityIndicator size="small" color={COLORS.badgeUrgentText} />
          ) : (
            <>
              <VectorIcon
                type="MaterialCommunityIcons"
                name="logout"
                size={wp(5)}
                color={COLORS.badgeUrgentText}
              />
              <Text style={styles.logoutText}>Logout</Text>
            </>
          )}
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

export default MoreScreen;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: wp(5),
    paddingTop: hp(1.2),
    paddingBottom: hp(13),
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: hp(8),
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
    marginTop: hp(0.5),
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: wp(2),
    marginTop: hp(2.5),
    paddingVertical: hp(1.6),
    borderRadius: wp(3.5),
    borderWidth: 1,
    borderColor: COLORS.badgeUrgentText,
    backgroundColor: COLORS.badgeUrgentBg,
  },
  logoutText: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.badgeUrgentText,
  },
});
