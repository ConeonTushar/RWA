import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Modal,
  Platform,
  Pressable,
  RefreshControl,
  StatusBar,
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
import ApprovalStatusBadge from '../../components/approvals/ApprovalStatusBadge';
import VectorIcon from '../../components/elements/VectorIcon';
import { LOCAL_BUSINESS_DETAIL_SCREEN } from '../../navigations/url';
import { SCREENPARAMS } from '../../navigations/types';
import { useAppDispatch, useAppSelector } from '../../stores/hooks';
import { selectSocietyId } from '../Onboarding/Services/Auth.selector';
import { fetchBusinesses } from './Services/ApprovalsSlices';
import {
  selectBusinesses,
  selectBusinessesLoading,
} from './Services/ApprovalsSelectors';
import { BusinessStatus, LocalBusinessItem } from './Services/ApprovalsTypes';

const STATUS_FILTERS: { id: BusinessStatus; label: string }[] = [
  { id: 'all', label: 'All businesses' },
  { id: 'pending', label: 'Pending' },
  { id: 'approved', label: 'Approved' },
  { id: 'rejected', label: 'Rejected' },
];

const getStatusBadgeProps = (
  status?: string | null,
): { label: string; variant: 'warning' | 'success' | 'urgent' } => {
  const normalized = (status || 'pending').toLowerCase();
  if (normalized === 'approved') {
    return { label: 'Approved', variant: 'success' };
  }
  if (normalized === 'rejected') {
    return { label: 'Rejected', variant: 'urgent' };
  }
  return { label: 'Pending', variant: 'warning' };
};

const formatDateLabel = (isoDate?: string | null): string | undefined => {
  if (!isoDate) return undefined;
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

const LocalBusinessesScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<SCREENPARAMS>>();
  const dispatch = useAppDispatch();

  const societyId = useAppSelector(selectSocietyId);
  const businesses = useAppSelector(selectBusinesses);
  const loading = useAppSelector(selectBusinessesLoading);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<BusinessStatus>('all');
  const [isFilterModalVisible, setIsFilterModalVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const loadBusinesses = useCallback(
    async (searchText = searchQuery, statusValue = statusFilter) => {
      await dispatch(
        fetchBusinesses({
          status: statusValue,
          search: searchText,
          societyId,
        }),
      );
    },
    [dispatch, societyId, searchQuery, statusFilter],
  );

  useFocusEffect(
    useCallback(() => {
      loadBusinesses(searchQuery, statusFilter);
    }, [loadBusinesses, searchQuery, statusFilter]),
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      loadBusinesses(searchQuery, statusFilter);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery, statusFilter, loadBusinesses]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadBusinesses(searchQuery, statusFilter);
    setRefreshing(false);
  }, [loadBusinesses, searchQuery, statusFilter]);

  const handleItemPress = (item: LocalBusinessItem) => {
    navigation.navigate(LOCAL_BUSINESS_DETAIL_SCREEN, {
      businessId: item.id,
      business: item,
    });
  };

  const renderBusinessCard = ({
    item,
    index,
  }: {
    item: LocalBusinessItem;
    index: number;
  }) => {
    const badge = getStatusBadgeProps(item.status);
    const categoryText = [item.category, item.subcategory]
      .filter(Boolean)
      .join(' · ');
    const subtitleParts = [categoryText, item.towerFlat].filter(Boolean);
    const subtitle = subtitleParts.join(' · ') || item.businessType || '-';
    const ownerInfo = [item.ownerName, item.businessType]
      .filter(Boolean)
      .join(' · ');
    const createdLabel = formatDateLabel(item.createdAt);

    return (
      <View>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => handleItemPress(item)}
          style={styles.cardContainer}
        >
          <View style={styles.avatarContainer}>
            {item.logoUrl ? (
              <Image source={{ uri: item.logoUrl }} style={styles.avatarImage} />
            ) : (
              <VectorIcon
                type="MaterialCommunityIcons"
                name="storefront-outline"
                size={wp(5.5)}
                color={COLORS.greenPrimary}
              />
            )}
          </View>

          <View style={styles.contentContainer}>
            <View style={styles.topRow}>
              <Text style={styles.title} numberOfLines={1}>
                {item.businessName}
              </Text>
              <ApprovalStatusBadge
                label={badge.label}
                variant={badge.variant}
              />
            </View>

            <Text style={styles.subtitle} numberOfLines={1}>
              {subtitle}
            </Text>

            {ownerInfo ? (
              <View style={styles.detailRow}>
                <View style={styles.bulletDot} />
                <Text style={styles.detailText} numberOfLines={1}>
                  {ownerInfo}
                </Text>
              </View>
            ) : null}

            <View style={styles.metaRow}>
              {createdLabel ? (
                <Text style={styles.submittedText}>
                  Submitted {createdLabel}
                </Text>
              ) : null}
              {item.isVerified ? (
                <View style={styles.verifiedTag}>
                  <VectorIcon
                    type="MaterialIcons"
                    name="verified"
                    size={wp(3.5)}
                    color={COLORS.greenPrimary}
                  />
                  <Text style={styles.verifiedText}>Verified</Text>
                </View>
              ) : null}
            </View>
          </View>
        </TouchableOpacity>

        {index < businesses.length - 1 && <View style={styles.divider} />}
      </View>
    );
  };

  return (
    <View style={styles.screen}>
      <StatusBar
        barStyle="dark-content"
        {...(Platform.OS === 'android'
          ? { backgroundColor: COLORS.white }
          : {})}
      />

      <View style={styles.topContainer}>
        <NoticeHeader
          title="Local Businesses"
          onBackPress={() => navigation.goBack()}
        />

        <NoticeSearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search business, owner or category"
          onFilterPress={() => setIsFilterModalVisible(true)}
          isFilterActive={statusFilter !== 'all'}
          containerStyle={styles.searchSpacing}
        />
      </View>

      {loading && businesses.length === 0 ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.greenPrimary} />
        </View>
      ) : (
        <FlatList
          data={businesses}
          keyExtractor={item => String(item.id)}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={[COLORS.greenPrimary]}
              tintColor={COLORS.greenPrimary}
            />
          }
          renderItem={renderBusinessCard}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <VectorIcon
                type="MaterialCommunityIcons"
                name="storefront-outline"
                size={wp(10)}
                color={COLORS.mutedText}
              />
              <Text style={styles.emptyTitle}>No businesses found</Text>
              <Text style={styles.emptySubtitle}>
                Try adjusting your search or filter criteria.
              </Text>
            </View>
          }
        />
      )}

      <Modal
        visible={isFilterModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsFilterModalVisible(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setIsFilterModalVisible(false)}
        >
          <Pressable style={styles.modalCard} onPress={() => {}}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Filter Businesses</Text>
              <TouchableOpacity
                onPress={() => setIsFilterModalVisible(false)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <VectorIcon
                  type="Feather"
                  name="x"
                  size={wp(5)}
                  color={COLORS.textSecondary}
                />
              </TouchableOpacity>
            </View>

            {STATUS_FILTERS.map(option => {
              const isSelected = statusFilter === option.id;
              return (
                <TouchableOpacity
                  key={option.id}
                  activeOpacity={0.75}
                  onPress={() => {
                    setStatusFilter(option.id);
                    setIsFilterModalVisible(false);
                  }}
                  style={[
                    styles.modalOption,
                    isSelected && styles.modalOptionSelected,
                  ]}
                >
                  <Text
                    style={[
                      styles.modalOptionText,
                      isSelected && styles.modalOptionTextSelected,
                    ]}
                  >
                    {option.label}
                  </Text>
                  {isSelected ? (
                    <VectorIcon
                      type="Feather"
                      name="check"
                      size={wp(4.2)}
                      color={COLORS.greenPrimary}
                    />
                  ) : null}
                </TouchableOpacity>
              );
            })}
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
};

export default LocalBusinessesScreen;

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
    marginBottom: hp(0.8),
  },
  listContent: {
    flexGrow: 1,
    paddingHorizontal: wp(5),
    paddingBottom: hp(4),
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: hp(1.8),
  },
  avatarContainer: {
    width: wp(11.5),
    height: wp(11.5),
    borderRadius: wp(5.75),
    backgroundColor: COLORS.badgeGreenBg,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: wp(3.5),
    overflow: 'hidden',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  contentContainer: {
    flex: 1,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: hp(0.3),
  },
  title: {
    flex: 1,
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
    marginRight: wp(2),
  },
  subtitle: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.minTiny,
    color: COLORS.textSecondary,
    marginBottom: hp(0.5),
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: hp(0.4),
  },
  bulletDot: {
    width: wp(1.5),
    height: wp(1.5),
    borderRadius: wp(0.75),
    backgroundColor: COLORS.darkText,
    marginRight: wp(2),
  },
  detailText: {
    flex: 1,
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.minTiny,
    color: COLORS.charcoalText,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: hp(0.2),
  },
  submittedText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.mutedText,
  },
  verifiedTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(1),
  },
  verifiedText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.greenPrimary,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.statCardBorder,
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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 15, 17, 0.35)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: wp(8),
  },
  modalCard: {
    width: '100%',
    backgroundColor: COLORS.white,
    borderRadius: wp(4),
    padding: wp(5),
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: hp(1.5),
  },
  modalTitle: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.l2,
    color: COLORS.darkText,
  },
  modalOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: hp(1.4),
    paddingHorizontal: wp(3.5),
    borderRadius: wp(2.5),
    marginBottom: hp(0.6),
  },
  modalOptionSelected: {
    backgroundColor: COLORS.badgeGreenBg,
  },
  modalOptionText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
  },
  modalOptionTextSelected: {
    fontFamily: FONTS.SEMI_OUTFIT,
    color: COLORS.greenPrimary,
  },
});
