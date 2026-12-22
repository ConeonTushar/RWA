import React, { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Platform,
  RefreshControl,
  StatusBar,
  StyleSheet,
  Text,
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

  const filteredBroadcasts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return broadcasts;
    return broadcasts.filter(item => {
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
  }, [broadcasts, searchQuery]);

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
              <Text style={styles.emptyTitle}>No Broadcasts Yet</Text>
              <Text style={styles.emptySubtitle}>
                Tap Create Broadcast below to send an emergency alert.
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
    paddingTop: hp(0.8),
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
});
