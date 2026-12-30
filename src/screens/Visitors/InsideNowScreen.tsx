import React, { useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import SubmitButton from '../../components/elements/SubmitButton';
import { EventHeader, EventSearchBar } from '../../components/events';
import {
  InsideCategoryFilter,
  VisitorDetailModal,
  VisitorItemData,
} from '../../components/visitors';
import { SCREENPARAMS } from '../../navigations/types';

const CATEGORY_CHIPS: Array<{ id: InsideCategoryFilter; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'guests', label: 'Guests' },
  { id: 'deliveries', label: 'Deliveries' },
  { id: 'daily_help', label: 'Daily help' },
];

const INITIAL_INSIDE: VisitorItemData[] = [
  {
    id: 'in-1',
    name: 'Rahul Sharma',
    flat: 'B-402',
    visitorType: 'Guest',
    guardName: 'Amit Kumar',
    entryTime: '10:15 AM',
    timeInside: '1h 20m',
    status: 'Inside',
    logTab: 'inside',
  },
  {
    id: 'in-2',
    name: 'Amazon Delivery',
    flat: 'A-201',
    visitorType: 'Delivery',
    guardName: 'Rakesh Verma',
    entryTime: '11:05 AM',
    timeInside: '30m',
    status: 'Inside',
    logTab: 'inside',
  },
  {
    id: 'in-3',
    name: 'Sunita Devi',
    flat: 'C-104',
    visitorType: 'Daily help',
    guardName: 'Amit Kumar',
    entryTime: '09:00 AM',
    timeInside: '2h 35m',
    status: 'Inside',
    logTab: 'inside',
  },
];

const InsideNowScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<SCREENPARAMS>>();

  const [people, setPeople] = useState<VisitorItemData[]>(INITIAL_INSIDE);
  const [activeCategory, setActiveCategory] =
    useState<InsideCategoryFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedVisitor, setSelectedVisitor] =
    useState<VisitorItemData | null>(null);

  const filteredPeople = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return people.filter(item => {
      if (activeCategory === 'guests' && item.visitorType !== 'Guest') {
        return false;
      }
      if (activeCategory === 'deliveries' && item.visitorType !== 'Delivery') {
        return false;
      }
      if (
        activeCategory === 'daily_help' &&
        item.visitorType !== 'Daily help'
      ) {
        return false;
      }
      if (!query) {
        return true;
      }
      return (
        item.name.toLowerCase().includes(query) ||
        item.flat.toLowerCase().includes(query)
      );
    });
  }, [people, activeCategory, searchQuery]);

  const handleMarkExit = (visitor: VisitorItemData) => {
    Alert.alert('Mark Exit', `Mark ${visitor.name} as exited?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Mark Exit',
        onPress: () => {
          setPeople(prev => prev.filter(item => item.id !== visitor.id));
        },
      },
    ]);
  };

  return (
    <View style={styles.screen}>
      <View style={styles.topContainer}>
        <EventHeader
          title="Inside Now"
          onBackPress={() => navigation.goBack()}
        />

        <EventSearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search name, flat or vehicle"
          containerStyle={styles.searchSpacing}
        />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
        >
          {CATEGORY_CHIPS.map(chip => {
            const isActive = chip.id === activeCategory;
            return (
              <TouchableOpacity
                key={chip.id}
                activeOpacity={0.75}
                onPress={() => setActiveCategory(chip.id)}
                style={[
                  styles.chip,
                  isActive ? styles.activeChip : styles.inactiveChip,
                ]}
              >
                <Text
                  style={[
                    styles.chipText,
                    isActive ? styles.activeChipText : styles.inactiveChipText,
                  ]}
                >
                  {chip.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>CURRENTLY INSIDE</Text>
          <Text style={styles.countText}>{filteredPeople.length} PEOPLE</Text>
        </View>
      </View>

      <FlatList
        data={filteredPeople}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <TouchableOpacity
            activeOpacity={0.75}
            onPress={() => setSelectedVisitor(item)}
            style={styles.rowCard}
          >
            <View style={styles.avatarCircle} />
            <View style={styles.infoColumn}>
              <Text style={styles.nameText}>{item.name}</Text>
              <Text style={styles.subText}>
                {item.flat} · {item.visitorType}
              </Text>
            </View>
            <SubmitButton
              title="Mark Exit"
              onPress={() => handleMarkExit(item)}
              containerStyle={styles.exitBtnContainer}
              buttonStyle={styles.exitBtn}
              textStyle={styles.exitBtnText}
            />
          </TouchableOpacity>
        )}
      />

      <VisitorDetailModal
        visible={!!selectedVisitor}
        visitor={selectedVisitor}
        onClose={() => setSelectedVisitor(null)}
      />
    </View>
  );
};

export default InsideNowScreen;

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
  chipsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: hp(0.5),
    marginTop: hp(1.4),
    gap: wp(2.2),
  },
  chip: {
    paddingHorizontal: wp(4.5),
    paddingVertical: hp(0.85),
    borderRadius: wp(5),
    borderWidth: 1,
  },
  activeChip: {
    backgroundColor: COLORS.approvalChipActiveBg,
    borderColor: 'transparent',
  },
  inactiveChip: {
    backgroundColor: COLORS.white,
    borderColor: COLORS.cardBorder,
  },
  chipText: {
    fontSize: FONTSIZE.xsmall,
    fontFamily: FONTS.REGULAR_OUTFIT,
  },
  activeChipText: {
    color: COLORS.approvalChipActiveText,
    fontFamily: FONTS.MEDIUM_OUTFIT,
  },
  inactiveChipText: {
    color: COLORS.textSecondary,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: hp(2),
    marginBottom: hp(0.8),
  },
  sectionTitle: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.minTiny,
    color: COLORS.darkText,
    letterSpacing: 0.6,
  },
  countText: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.greenPrimary,
  },
  listContent: {
    flexGrow: 1,
    paddingHorizontal: wp(5),
    paddingBottom: hp(4),
  },
  rowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: hp(1.6),
    borderBottomWidth: 1,
    borderStyle: 'dashed',
    borderColor: COLORS.dashedBorder,
  },
  avatarCircle: {
    width: wp(12.5),
    height: wp(12.5),
    borderRadius: wp(6.25),
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    marginRight: wp(3.2),
  },
  infoColumn: {
    flex: 1,
  },
  nameText: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
  },
  subText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.textSecondary,
    marginTop: hp(0.3),
  },
  exitBtnContainer: {
    width: wp(26),
    paddingTop: 0,
  },
  exitBtn: {
    height: hp(4.6),
    borderRadius: wp(2.5),
  },
  exitBtnText: {
    fontSize: FONTSIZE.xxsmall,
  },
});
