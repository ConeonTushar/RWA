import React, { useMemo, useState } from 'react';
import {
  FlatList,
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
import { NoticeHeader, NoticeSearchBar } from '../../components/notices';
import {
  IncidentCard,
  IncidentFilter,
  IncidentItemData,
} from '../../components/incidents';
import VectorIcon from '../../components/elements/VectorIcon';
import { INCIDENT_DETAIL_SCREEN } from '../../navigations/url';
import { SCREENPARAMS } from '../../navigations/types';

const FILTER_TABS: Array<{ id: IncidentFilter; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'open', label: 'Open' },
  { id: 'closed', label: 'Closed' },
];

const INITIAL_INCIDENTS: IncidentItemData[] = [
  {
    id: 'inc-1',
    title: 'Unauthorised entry attempt',
    guardName: 'Amit Kumar',
    gate: 'Main Gate',
    timestamp: 'Today · 10:42 AM',
    detailTimestamp: 'Main Gate · Today, 10:42 AM',
    description:
      'A visitor attempted to enter without the required verification. The guard reported the incident for management review.',
    guardNotes: 'Visitor was asked to verify details before entry.',
    status: 'open',
  },
  {
    id: 'inc-2',
    title: 'Unauthorised entry attempt',
    guardName: 'Amit Kumar',
    gate: 'Main Gate',
    timestamp: 'Today · 10:42 AM',
    detailTimestamp: 'Main Gate · Today, 10:42 AM',
    description:
      'A visitor attempted to enter without the required verification. The guard reported the incident for management review.',
    guardNotes: 'Visitor was asked to verify details before entry.',
    status: 'open',
  },
  {
    id: 'inc-3',
    title: 'Basement gate barrier malfunction',
    guardName: 'Rakesh Singh',
    gate: 'Basement Gate',
    timestamp: 'Yesterday · 6:15 PM',
    detailTimestamp: 'Basement Gate · Yesterday, 6:15 PM',
    description:
      'Boom barrier sensor stopped responding during evening rush hour.',
    guardNotes: 'Switched to manual log until technician arrived.',
    status: 'closed',
    outcome: 'Sensor replaced by maintenance team.',
  },
];

const IncidentReportsScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<SCREENPARAMS>>();

  const [incidents, setIncidents] =
    useState<IncidentItemData[]>(INITIAL_INCIDENTS);
  const [activeFilter, setActiveFilter] = useState<IncidentFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredIncidents = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return incidents.filter(item => {
      if (activeFilter !== 'all' && item.status !== activeFilter) {
        return false;
      }
      if (!query) {
        return true;
      }
      return (
        item.title.toLowerCase().includes(query) ||
        item.guardName.toLowerCase().includes(query) ||
        item.gate.toLowerCase().includes(query)
      );
    });
  }, [incidents, activeFilter, searchQuery]);

  const handleOpenIncident = (incident: IncidentItemData) => {
    navigation.navigate(INCIDENT_DETAIL_SCREEN, {
      incident,
      onCloseIncident: (id: string, outcome: string, closeNote: string) => {
        setIncidents(prev =>
          prev.map(item =>
            item.id === id
              ? { ...item, status: 'closed', outcome, closeNote }
              : item,
          ),
        );
      },
    });
  };

  return (
    <View style={styles.screen}>
      <View style={styles.topContainer}>
        <NoticeHeader
          title="Incident Reports"
          onBackPress={() => navigation.goBack()}
        />

        <NoticeSearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search incidents"
          containerStyle={styles.searchSpacing}
        />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabsRow}
        >
          {FILTER_TABS.map(tab => {
            const isActive = tab.id === activeFilter;
            return (
              <TouchableOpacity
                key={tab.id}
                activeOpacity={0.75}
                onPress={() => setActiveFilter(tab.id)}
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
          <Text style={styles.sectionTitle}>REPORTED INCIDENTS</Text>
          <Text style={styles.countText}>{filteredIncidents.length}</Text>
        </View>
      </View>

      <FlatList
        data={filteredIncidents}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <IncidentCard incident={item} onPress={handleOpenIncident} />
        )}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <VectorIcon
              type="MaterialCommunityIcons"
              name="clipboard-alert-outline"
              size={wp(9)}
              color={COLORS.mutedText}
            />
            <Text style={styles.emptyTitle}>No incidents found</Text>
            <Text style={styles.emptySubtitle}>
              No reported incidents match your current filter.
            </Text>
          </View>
        }
      />
    </View>
  );
};

export default IncidentReportsScreen;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  topContainer: {
    paddingHorizontal: wp(5),
    paddingTop: hp(0.8),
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
});
