import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Platform,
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
import { ConfirmModal, VectorIcon } from '../../components/elements';
import {
  BLOCKLIST_SCREEN,
  DAILY_HELP_SCREEN,
  EMERGENCY_BROADCAST_SCREEN,
  EVENTS_SCREEN,
  GUARDS_SCREEN,
  INCIDENT_REPORTS_SCREEN,
  LOCAL_BUSINESSES_SCREEN,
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
  VENDORS_LIST_SCREEN,
  VISITOR_LOG_SCREEN,
} from '../../navigations/url';
import { useAppDispatch, useAppSelector } from '../../stores/hooks';
import {
  fetchProfile,
  logout,
  logoutUser,
} from '../Onboarding/Services/Auth.slices';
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
        iconColor: '#2563EB',
        backgroundColor: '#EFF6FF',
      },
      // {
      //   id: 'emergency-alerts',
      //   label: 'Emergency Alerts',
      //   iconName: 'alert-circle-outline',
      //   iconType: 'MaterialCommunityIcons',
      //   route: EMERGENCY_BROADCAST_SCREEN,
      //   iconColor: '#DC2626',
      //   backgroundColor: '#FEF2F2',
      // },
      {
        id: 'polls',
        label: 'Polls',
        iconName: 'poll',
        iconType: 'MaterialCommunityIcons',
        route: POLLS_SCREEN,
        iconColor: '#7C3AED',
        backgroundColor: '#F5F3FF',
      },
      {
        id: 'events',
        label: 'Events',
        iconName: 'calendar-star',
        iconType: 'MaterialCommunityIcons',
        route: EVENTS_SCREEN,
        iconColor: '#D97706',
        backgroundColor: '#FFFBEB',
      },
      // {
      //   id: 'promotion-banner',
      //   label: 'Promotion Banner',
      //   iconName: 'image-outline',
      //   iconType: 'MaterialCommunityIcons',
      //   route: PROMOTION_BANNER_SCREEN,
      //   iconColor: '#DB2777',
      //   backgroundColor: '#FDF2F8',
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
        iconColor: '#059669',
        backgroundColor: '#ECFDF5',
      },
      {
        id: 'guards',
        label: 'Guards & Shifts',
        iconName: 'shield-account-outline',
        iconType: 'MaterialCommunityIcons',
        route: GUARDS_SCREEN,
        iconColor: '#4F46E5',
        backgroundColor: '#EEF2FF',
      },

      {
        id: 'incident-reports',
        label: 'Incident Reports',
        iconName: 'alert-octagon-outline',
        iconType: 'MaterialCommunityIcons',
        route: INCIDENT_REPORTS_SCREEN,
        iconColor: '#EA580C',
        backgroundColor: '#FFF7ED',
      },
      {
        id: 'daily-help',
        label: 'Daily Help',
        iconName: 'account-details-outline',
        iconType: 'MaterialCommunityIcons',
        route: DAILY_HELP_SCREEN,
        iconColor: '#0891B2',
        backgroundColor: '#ECFEFF',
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
        iconColor: '#0F6B4E',
        backgroundColor: '#E8F8EE',
      },
      {
        id: 'vendors',
        label: 'Vendors',
        iconName: 'storefront-outline',
        iconType: 'MaterialCommunityIcons',
        route: VENDORS_LIST_SCREEN,
        iconColor: '#9333EA',
        backgroundColor: '#FAF5FF',
      },
      {
        id: 'local-businesses',
        label: 'Local Businesses',
        iconName: 'store-outline',
        iconType: 'MaterialCommunityIcons',
        route: LOCAL_BUSINESSES_SCREEN,
        iconColor: '#0284C7',
        backgroundColor: '#F0F9FF',
      },
    ],
  },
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
  const [logoutModalVisible, setLogoutModalVisible] = useState(false);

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
      await asyncStorageService.clearAll();
      dispatch(logout());
      setIsLoggingOut(false);
      setLogoutModalVisible(false);
      const rootNavigation = navigation.getParent() ?? navigation;
      rootNavigation.reset({
        index: 0,
        routes: [{ name: LOGIN_SCREEN }],
      });
    }
  };

  const handleLogoutPress = () => {
    setLogoutModalVisible(true);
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
      </ScrollView>

      <View style={styles.footerContainer}>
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
      </View>

      <ConfirmModal
        visible={logoutModalVisible}
        title="Logout"
        message="Are you sure you want to logout?"
        confirmText="Logout"
        cancelText="Cancel"
        destructive
        loading={isLoggingOut}
        iconName="log-out"
        iconType="Feather"
        onCancel={() => setLogoutModalVisible(false)}
        onConfirm={performLogout}
      />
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
    paddingTop: Platform.OS === 'ios' ? hp(1.2) : 0,
    paddingBottom: hp(2),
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
  footerContainer: {
    paddingHorizontal: wp(5),
    paddingTop: hp(2),
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.cardBorder,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: wp(2),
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
