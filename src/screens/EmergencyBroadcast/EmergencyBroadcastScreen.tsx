import React, { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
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
import SubmitButton from '../../components/elements/SubmitButton';
import VectorIcon from '../../components/elements/VectorIcon';
import { SCREENPARAMS } from '../../navigations/types';
import { CREATE_EMERGENCY_BROADCAST_SCREEN } from '../../navigations/url';
import { useAppDispatch, useAppSelector } from '../../stores/hooks';
import {
  selectBroadcastList,
  selectBroadcastListLoading,
} from './Services/EmergencyBroadcastSelectors';
import { fetchBroadcastList } from './Services/EmergencyBroadcastSlices';
import { EmergencyBroadcastItem } from './Services/EmergencyBroadcastTypes';

const formatBroadcastLabel = (value?: string): string => {
  if (!value) return '-';
  return value.replace(/_/g, ' ').replace(/\b\w/g, char => char.toUpperCase());
};

const formatBroadcastDate = (isoDate?: string): string => {
  if (!isoDate) return '';
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const EmergencyBroadcastScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<SCREENPARAMS>>();
  const dispatch = useAppDispatch();

  const broadcasts = useAppSelector(selectBroadcastList);
  const loading = useAppSelector(selectBroadcastListLoading);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('All');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');
  const [isFilterModalVisible, setIsFilterModalVisible] = useState(false);

  const typeFilters = useMemo(() => {
    const types = Array.from(
      new Set(
        broadcasts
          .map(item => item.broadcastType?.trim())
          .filter((value): value is string => Boolean(value)),
      ),
    );
    return ['All', ...types];
  }, [broadcasts]);

  const statusFilters = useMemo(() => {
    const statuses = Array.from(
      new Set(
        broadcasts
          .map(item => item.deliveryStatus?.trim())
          .filter((value): value is string => Boolean(value)),
      ),
    );
    return ['All', ...statuses];
  }, [broadcasts]);

  const isFilterActive = selectedType !== 'All' || selectedStatus !== 'All';

  const filteredBroadcasts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return broadcasts.filter(item => {
      if (selectedType !== 'All' && item.broadcastType !== selectedType) {
        return false;
      }
      if (selectedStatus !== 'All' && item.deliveryStatus !== selectedStatus) {
        return false;
      }
      if (!q) return true;
      const typeLabel = formatBroadcastLabel(item.broadcastType).toLowerCase();
      const recipientLabel = formatBroadcastLabel(
        item.recipients,
      ).toLowerCase();
      return (
        typeLabel.includes(q) ||
        item.broadcastType.toLowerCase().includes(q) ||
        item.message.toLowerCase().includes(q) ||
        recipientLabel.includes(q) ||
        item.deliveryStatus.toLowerCase().includes(q)
      );
    });
  }, [broadcasts, searchQuery, selectedType, selectedStatus]);

  const loadBroadcasts = useCallback(async () => {
    await dispatch(fetchBroadcastList());
  }, [dispatch]);

  useFocusEffect(
    useCallback(() => {
      loadBroadcasts();
    }, [loadBroadcasts]),
  );

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadBroadcasts();
    setRefreshing(false);
  }, [loadBroadcasts]);

  const handleCreateBroadcast = () => {
    navigation.navigate(CREATE_EMERGENCY_BROADCAST_SCREEN);
  };

  const renderBroadcastItem = ({ item }: { item: EmergencyBroadcastItem }) => {
    const isPending = item.deliveryStatus?.toLowerCase() === 'pending';

    return (
      <View style={styles.card}>
        <View style={styles.cardTop}>
          <Text style={styles.typeText}>
            {formatBroadcastLabel(item.broadcastType)}
          </Text>
          <View
            style={[
              styles.statusBadge,
              isPending ? styles.statusBadgePending : styles.statusBadgeSent,
            ]}
          >
            <Text
              style={[
                styles.statusBadgeText,
                isPending
                  ? styles.statusBadgeTextPending
                  : styles.statusBadgeTextSent,
              ]}
            >
              {formatBroadcastLabel(item.deliveryStatus)}
            </Text>
          </View>
        </View>

        <Text style={styles.messageText}>{item.message}</Text>

        <View style={styles.metaRow}>
          <Text style={styles.metaText}>
            To: {formatBroadcastLabel(item.recipients)}
          </Text>
          {item.createdAt ? (
            <Text style={styles.metaText}>
              {formatBroadcastDate(item.createdAt)}
            </Text>
          ) : null}
        </View>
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

      <View style={styles.headerWrapper}>
        <NoticeHeader
          title="Emergency Broadcast"
          onBackPress={() => navigation.goBack()}
        />

        <NoticeSearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search broadcasts by type or message"
          onFilterPress={() => setIsFilterModalVisible(true)}
          isFilterActive={isFilterActive}
          containerStyle={styles.searchSpacing}
        />
      </View>

      {loading && broadcasts.length === 0 ? (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color={COLORS.greenPrimary} />
        </View>
      ) : (
        <FlatList
          data={filteredBroadcasts}
          keyExtractor={item => String(item.broadcastId)}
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
          renderItem={renderBroadcastItem}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <VectorIcon
                type="MaterialCommunityIcons"
                name="bullhorn-outline"
                size={wp(10)}
                color={COLORS.mutedText}
              />
              <Text style={styles.emptyTitle}>
                {broadcasts.length > 0
                  ? 'No Matching Broadcasts'
                  : 'No Broadcasts Yet'}
              </Text>
              <Text style={styles.emptySubtitle}>
                {broadcasts.length > 0
                  ? 'Try adjusting your search or filter criteria.'
                  : 'Tap Create Broadcast below to send an emergency alert.'}
              </Text>
            </View>
          }
        />
      )}

      <View style={styles.bottomFooter}>
        <SubmitButton
          title="Create Broadcast"
          onPress={handleCreateBroadcast}
          containerStyle={styles.createBtnContainer}
        />
      </View>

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
              <Text style={styles.modalTitle}>Filter Broadcasts</Text>
              <View style={styles.modalHeaderActions}>
                {isFilterActive ? (
                  <TouchableOpacity
                    onPress={() => {
                      setSelectedType('All');
                      setSelectedStatus('All');
                    }}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    <Text style={styles.resetText}>Reset</Text>
                  </TouchableOpacity>
                ) : null}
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
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              style={styles.modalScroll}
            >
              <Text style={styles.filterSectionLabel}>Broadcast Type</Text>
              {typeFilters.map(type => {
                const isSelected = selectedType === type;
                return (
                  <TouchableOpacity
                    key={type}
                    activeOpacity={0.75}
                    onPress={() => {
                      setSelectedType(type);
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
                      {type === 'All' ? 'All Types' : formatBroadcastLabel(type)}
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

              <Text style={[styles.filterSectionLabel, styles.statusSectionTop]}>
                Delivery Status
              </Text>
              {statusFilters.map(status => {
                const isSelected = selectedStatus === status;
                return (
                  <TouchableOpacity
                    key={status}
                    activeOpacity={0.75}
                    onPress={() => {
                      setSelectedStatus(status);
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
                      {status === 'All'
                        ? 'All Statuses'
                        : formatBroadcastLabel(status)}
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
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
};

export default EmergencyBroadcastScreen;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  headerWrapper: {
    paddingHorizontal: wp(5),
    paddingTop: Platform.OS === 'ios' ? hp(0.8) : 0,
    backgroundColor: COLORS.white,
  },
  searchSpacing: {
    marginTop: hp(1),
    marginBottom: hp(0.4),
  },
  loaderContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listContent: {
    flexGrow: 1,
    paddingHorizontal: wp(5),
    paddingTop: hp(1.2),
    paddingBottom: hp(4),
  },
  card: {
    backgroundColor: COLORS.lightGrey,
    borderRadius: wp(3.2),
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    paddingHorizontal: wp(4),
    paddingVertical: hp(1.5),
    marginBottom: hp(1.4),
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: hp(0.7),
  },
  typeText: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
  },
  statusBadge: {
    paddingHorizontal: wp(2.8),
    paddingVertical: hp(0.35),
    borderRadius: wp(3.5),
  },
  statusBadgePending: {
    backgroundColor: COLORS.approvalAmberBg,
  },
  statusBadgeSent: {
    backgroundColor: COLORS.badgeGreenBg,
  },
  statusBadgeText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
  },
  statusBadgeTextPending: {
    color: COLORS.approvalAmberText,
  },
  statusBadgeTextSent: {
    color: COLORS.badgeGreenText,
  },
  messageText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.tiny,
    color: COLORS.charcoalText,
    marginBottom: hp(1),
    lineHeight: hp(2.2),
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  metaText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.textSecondary,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: hp(12),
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
    textAlign: 'center',
    paddingHorizontal: wp(6),
  },
  bottomFooter: {
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.cardBorder,
    paddingHorizontal: wp(5),
    paddingTop: hp(1.4),
    paddingBottom: Platform.OS === 'ios' ? hp(3) : hp(2),
  },
  createBtnContainer: {
    paddingTop: 0,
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
    maxHeight: hp(70),
    backgroundColor: COLORS.white,
    borderRadius: wp(4),
    padding: wp(4.5),
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: hp(1.2),
  },
  modalHeaderActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(3.5),
  },
  modalTitle: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
  },
  resetText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.greenPrimary,
  },
  modalScroll: {
    flexGrow: 0,
  },
  filterSectionLabel: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: COLORS.textSecondary,
    marginBottom: hp(0.6),
  },
  statusSectionTop: {
    marginTop: hp(1.6),
  },
  modalOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: hp(1.2),
    paddingHorizontal: wp(3),
    borderRadius: wp(2.5),
  },
  modalOptionSelected: {
    backgroundColor: COLORS.lightGrey,
  },
  modalOptionText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.tiny,
    color: COLORS.darkText,
  },
  modalOptionTextSelected: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    color: COLORS.greenPrimary,
  },
});
