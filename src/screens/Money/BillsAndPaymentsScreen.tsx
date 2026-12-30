import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Platform,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SubmitButton, VectorIcon } from '../../components/elements';
import { DashedDivider, MoneyDetailHeader } from '../../components/money';
import { SCREENPARAMS } from '../../navigations/types';
import { BILL_PREVIEW_SCREEN, CREATE_BILL_SCREEN } from '../../navigations/url';
import { useAppDispatch, useAppSelector } from '../../stores/hooks';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import {
  selectBillRules,
  selectBillRulesError,
  selectBillRulesLoading,
} from './Services/MoneySelectors';
import { fetchBillRules } from './Services/MoneySlices';
import { BillRuleItem } from './Services/MoneyTypes';

const STATUS_CYCLE: Array<string | undefined> = [
  undefined,
  'active',
  'inactive',
];

const formatLabel = (value?: string | null, fallback = '') => {
  if (!value) {
    return fallback;
  }
  return value.replace(/_/g, ' ').replace(/\b\w/g, char => char.toUpperCase());
};

const getScopeSubtitle = (item: BillRuleItem) => {
  const frequency = item.repeatFrequency
    ? formatLabel(item.repeatFrequency)
    : item.isRecurring
    ? 'Every Month'
    : 'One-Time';

  let scope = formatLabel(item.billingScope, 'Entire Society');
  if (item.billingScope === 'individual') {
    scope = 'Individual flats';
  } else if (item.billingScope === 'block' && item.blockName) {
    scope = item.blockName;
  }

  return `${frequency} · ${scope}`;
};

const BillsAndPaymentsScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<SCREENPARAMS>>();
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();

  const billRules = useAppSelector(selectBillRules);
  const loading = useAppSelector(selectBillRulesLoading);
  const error = useAppSelector(selectBillRulesError);

  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilterIndex, setStatusFilterIndex] = useState(0);

  const activeStatusFilter = STATUS_CYCLE[statusFilterIndex];

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery.trim());
    }, 350);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const loadBillRules = useCallback(() => {
    dispatch(
      fetchBillRules({
        search: debouncedSearch || undefined,
        status: activeStatusFilter,
        page: 1,
        limit: 20,
      }),
    );
  }, [dispatch, debouncedSearch, activeStatusFilter]);

  useFocusEffect(
    useCallback(() => {
      loadBillRules();
    }, [loadBillRules]),
  );

  const handleCycleStatusFilter = () => {
    setStatusFilterIndex(prev => (prev + 1) % STATUS_CYCLE.length);
  };

  const renderBillRuleItem = ({
    item,
    index,
  }: {
    item: BillRuleItem;
    index: number;
  }) => {
    const isActive = (item.status ?? 'active').toLowerCase() === 'active';
    return (
      <View>
        <TouchableOpacity
          activeOpacity={0.8}
          style={styles.billCard}
          onPress={() =>
            navigation.navigate(BILL_PREVIEW_SCREEN, { billRuleId: item.id })
          }
        >
          <View style={styles.billTopRow}>
            <View style={styles.billIconBox} />

            <View style={styles.billInfo}>
              <Text style={styles.billTitle} numberOfLines={1}>
                {item.billTitle}
              </Text>
              <Text style={styles.billSubtitle} numberOfLines={1}>
                {getScopeSubtitle(item)}
              </Text>
            </View>

            <View
              style={[
                styles.statusBadge,
                isActive
                  ? styles.statusBadgeActive
                  : styles.statusBadgeInactive,
              ]}
            >
              <Text
                style={[
                  styles.statusText,
                  isActive
                    ? styles.statusTextActive
                    : styles.statusTextInactive,
                ]}
              >
                {isActive ? 'Active' : 'Inactive'}
              </Text>
            </View>
          </View>

          <View style={styles.billBottomRow}>
            <Text style={styles.amountLabel}>Amount</Text>
            <Text style={styles.amountValue}>
              ₹{Number(item.amount ?? 0).toLocaleString('en-IN')}
            </Text>
          </View>
        </TouchableOpacity>

        {index < billRules.length - 1 && (
          <DashedDivider style={styles.itemDivider} />
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.headerWrapper}>
        <MoneyDetailHeader
          title="Bills & Payments"
          onBackPress={() => navigation.goBack()}
        />
      </View>

      <View style={styles.searchWrapper}>
        <View style={styles.searchBar}>
          <VectorIcon
            type="Feather"
            name="search"
            size={wp(4.8)}
            color={COLORS.darkText}
          />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search name, flat or vehicle"
            placeholderTextColor={COLORS.textSecondary}
            style={styles.searchInput}
          />
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={handleCycleStatusFilter}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            style={styles.filterButton}
          >
            <VectorIcon
              type="Feather"
              name="sliders"
              size={wp(4.6)}
              color={activeStatusFilter ? COLORS.greenPrimary : COLORS.darkText}
            />
          </TouchableOpacity>
        </View>
        {Boolean(activeStatusFilter) && (
          <Text style={styles.filterHint}>
            Filter: {formatLabel(activeStatusFilter)}
          </Text>
        )}
      </View>

      <View style={styles.listContainer}>
        {loading && billRules.length === 0 ? (
          <View style={styles.centerState}>
            <ActivityIndicator size="small" color={COLORS.greenPrimary} />
          </View>
        ) : (
          <FlatList
            data={billRules}
            keyExtractor={item => String(item.id)}
            renderItem={renderBillRuleItem}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
            refreshControl={
              <RefreshControl
                refreshing={loading && billRules.length > 0}
                onRefresh={loadBillRules}
              />
            }
            ListEmptyComponent={
              <View style={styles.centerState}>
                <Text style={styles.emptyText}>
                  {error || 'No bill rules found.'}
                </Text>
              </View>
            }
          />
        )}
      </View>

      <View
        style={[
          styles.footerContainer,
          { paddingBottom: Math.max(insets.bottom, hp(2)) },
        ]}
      >
        <SubmitButton
          title="+ Create bill"
          variant="primary"
          onPress={() => navigation.navigate(CREATE_BILL_SCREEN)}
          containerStyle={styles.createBtnContainer}
          buttonStyle={styles.createBtn}
        />
      </View>
    </SafeAreaView>
  );
};

export default BillsAndPaymentsScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  headerWrapper: {
    paddingHorizontal: wp(4),
    paddingTop: Platform.OS === 'ios' ? hp(0.5) : 0,
  },
  searchWrapper: {
    paddingHorizontal: wp(5),
    marginTop: hp(1),
    marginBottom: hp(1.5),
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.lightGrey,
    borderRadius: wp(7),
    paddingHorizontal: wp(4),
    height: hp(5.6),
  },
  searchInput: {
    flex: 1,
    marginLeft: wp(2.5),
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
    paddingVertical: 0,
  },
  filterButton: {
    paddingLeft: wp(2),
  },
  filterHint: {
    marginTop: hp(0.6),
    marginLeft: wp(2),
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.greenPrimary,
  },
  listContainer: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: wp(5),
    paddingBottom: hp(2),
    flexGrow: 1,
  },
  billCard: {
    paddingVertical: hp(1.4),
  },
  billTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  billIconBox: {
    width: wp(12.5),
    height: wp(12.5),
    borderRadius: wp(3.5),
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    backgroundColor: COLORS.white,
  },
  billInfo: {
    flex: 1,
    marginHorizontal: wp(3.2),
  },
  billTitle: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
  },
  billSubtitle: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
    marginTop: hp(0.3),
  },
  statusBadge: {
    paddingHorizontal: wp(3.5),
    paddingVertical: hp(0.45),
    borderRadius: wp(4),
  },
  statusBadgeActive: {
    backgroundColor: '#DCFCE7',
  },
  statusBadgeInactive: {
    backgroundColor: COLORS.lightGrey,
  },
  statusText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
  },
  statusTextActive: {
    color: '#16A34A',
  },
  statusTextInactive: {
    color: COLORS.textSecondary,
  },
  billBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: hp(1.6),
  },
  amountLabel: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
  },
  amountValue: {
    fontFamily: FONTSIZE.small ? FONTS.SEMI_OUTFIT : FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
  },
  itemDivider: {
    marginVertical: hp(1),
  },
  centerState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: hp(8),
  },
  emptyText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  footerContainer: {
    paddingHorizontal: wp(5),
    paddingTop: hp(1),
    backgroundColor: COLORS.white,
  },
  createBtnContainer: {
    paddingTop: 0,
  },
  createBtn: {
    backgroundColor: COLORS.black,
  },
});
