import React, { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import { NoticeHeader, NoticeSearchBar } from '../../components/notices';
import {
  GuardCard,
  GuardDutyFilter,
  GuardItemData,
  GuardShift,
} from '../../components/guards';
import VectorIcon from '../../components/elements/VectorIcon';
import SubmitButton from '../../components/elements/SubmitButton';
import { ADD_GUARD_SCREEN, GUARD_DETAIL_SCREEN } from '../../navigations/url';
import { SCREENPARAMS } from '../../navigations/types';
import { useAppDispatch, useAppSelector } from '../../stores/hooks';
import { selectGuards, selectGuardsLoading } from './Services/GuardsSelectors';
import { fetchGuards } from './Services/GuardsSlices';

const DUTY_TABS: Array<{ id: GuardDutyFilter; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'on_duty', label: 'On duty' },
  { id: 'off_duty', label: 'Off duty' },
];

const formatShift = (shift?: string): GuardShift => {
  const normalized = (shift || '').trim().toLowerCase();
  if (normalized === 'evening') {
    return 'Evening';
  }
  if (normalized === 'night') {
    return 'Night';
  }
  return 'Morning';
};

const GuardsScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<SCREENPARAMS>>();
  const dispatch = useAppDispatch();

  const apiGuards = useAppSelector(selectGuards);
  const guardsLoading = useAppSelector(selectGuardsLoading);

  const [activeTab, setActiveTab] = useState<GuardDutyFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');

  useFocusEffect(
    useCallback(() => {
      dispatch(fetchGuards());
    }, [dispatch]),
  );

  const guards: GuardItemData[] = useMemo(() => {
    return apiGuards.map(item => ({
      id: String(item.id),
      guardCode: item.guardId,
      name: item.guardName,
      profileImage: item.profileImage,
      gate: item.gateName,
      shift: formatShift(item.shift),
      isOnDuty: item.dutyStatus === 'on_duty',
      mobile: '',
      submittedDate: '',
      workingDays: [],
    }));
  }, [apiGuards]);

  const filteredGuards = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return guards.filter(item => {
      if (activeTab === 'on_duty' && !item.isOnDuty) {
        return false;
      }
      if (activeTab === 'off_duty' && item.isOnDuty) {
        return false;
      }
      if (!query) {
        return true;
      }
      return (
        item.name.toLowerCase().includes(query) ||
        item.guardCode.toLowerCase().includes(query) ||
        item.gate.toLowerCase().includes(query)
      );
    });
  }, [guards, activeTab, searchQuery]);

  const handleAddGuard = () => {
    navigation.navigate(ADD_GUARD_SCREEN, {
      onAddGuard: () => {
        dispatch(fetchGuards());
      },
    });
  };

  const handleGuardPress = (guard: GuardItemData) => {
    navigation.navigate(GUARD_DETAIL_SCREEN, { guard });
  };

  return (
    <View style={styles.screen}>
      <View style={styles.topContainer}>
        <NoticeHeader
          title="Guards"
          onBackPress={() => navigation.goBack()}
        />

        <NoticeSearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search guards"
          containerStyle={styles.searchSpacing}
        />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabsRow}
        >
          {DUTY_TABS.map(tab => {
            const isActive = tab.id === activeTab;
            return (
              <TouchableOpacity
                key={tab.id}
                activeOpacity={0.75}
                onPress={() => setActiveTab(tab.id)}
                style={[
                  styles.tabChip,
                  isActive ? styles.activeTabChip : styles.inactiveTabChip,
                ]}
              >
                <Text
                  style={[
                    styles.tabText,
                    isActive ? styles.activeTabText : styles.inactiveTabText,
                  ]}
                >
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>GUARD DIRECTORY</Text>
          <Text style={styles.countText}>{filteredGuards.length}</Text>
        </View>
      </View>

      <FlatList
        data={filteredGuards}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={guardsLoading && guards.length > 0}
            onRefresh={() => {
              dispatch(fetchGuards());
            }}
            tintColor={COLORS.greenPrimary}
          />
        }
        renderItem={({ item }) => (
          <GuardCard guard={item} onPress={handleGuardPress} />
        )}
        ListEmptyComponent={
          guardsLoading ? (
            <View style={styles.emptyState}>
              <ActivityIndicator size="large" color={COLORS.greenPrimary} />
            </View>
          ) : (
            <View style={styles.emptyState}>
              <VectorIcon
                type="MaterialCommunityIcons"
                name="shield-account-outline"
                size={wp(9)}
                color={COLORS.mutedText}
              />
              <Text style={styles.emptyTitle}>No guards found</Text>
              <Text style={styles.emptySubtitle}>
                Tap Add Guard below to add a new security guard.
              </Text>
            </View>
          )
        }
      />

      <View style={styles.bottomFooter}>
        <SubmitButton
          title="Add Guard"
          onPress={handleAddGuard}
          containerStyle={styles.addBtnContainer}
        />
      </View>
    </View>
  );
};

export default GuardsScreen;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  topContainer: {
    paddingHorizontal: wp(5),
    paddingTop: Platform.OS === 'ios' ? hp(0.8) : 0,
    backgroundColor: COLORS.white,
  },
  searchSpacing: {
    marginTop: hp(1),
  },
  tabsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: hp(0.5),
    marginTop: hp(1.4),
    gap: wp(2.2),
  },
  tabChip: {
    paddingHorizontal: wp(4.5),
    paddingVertical: hp(0.85),
    borderRadius: wp(5),
    borderWidth: 1,
  },
  activeTabChip: {
    backgroundColor: COLORS.approvalChipActiveBg,
    borderColor: 'transparent',
  },
  inactiveTabChip: {
    backgroundColor: COLORS.white,
    borderColor: COLORS.cardBorder,
  },
  tabText: {
    fontSize: FONTSIZE.xsmall,
    fontFamily: FONTS.REGULAR_OUTFIT,
  },
  activeTabText: {
    color: COLORS.approvalChipActiveText,
    fontFamily: FONTS.MEDIUM_OUTFIT,
  },
  inactiveTabText: {
    color: COLORS.textSecondary,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: hp(2),
    marginBottom: hp(0.4),
  },
  sectionTitle: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.minTiny,
    color: COLORS.textSecondary,
    letterSpacing: 0.6,
  },
  countText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
  },
  listContent: {
    flexGrow: 1,
    paddingHorizontal: wp(5),
    paddingBottom: hp(4),
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: hp(10),
  },
  emptyTitle: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
    marginTop: hp(1.4),
  },
  emptySubtitle: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
    marginTop: hp(0.5),
  },
  bottomFooter: {
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.cardBorder,
    paddingHorizontal: wp(5),
    paddingTop: hp(1.4),
    paddingBottom: Platform.OS === 'ios' ? hp(3) : hp(2),
  },
  addBtnContainer: {
    paddingTop: 0,
  },
});
