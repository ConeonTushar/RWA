import React, { useCallback } from 'react';
import moment from 'moment';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Linking,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Platform,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import { NoticeHeader } from '../../components/notices';
import SubmitButton from '../../components/elements/SubmitButton';
import VectorIcon from '../../components/elements/VectorIcon';
import { ADD_PROMOTION_BANNER_SCREEN } from '../../navigations/url';
import { SCREENPARAMS } from '../../navigations/types';
import { PromotionBannerItem } from './types';
import { useAppDispatch, useAppSelector } from '../../stores/hooks';
import { selectSocietyId } from '../Onboarding/Services/Auth.selector';
import {
  selectDeletingResidentBannerId,
  selectResidentBanners,
  selectResidentBannersLoading,
} from './Services/PromotionBannerSelectors';
import {
  deleteResidentBanner,
  fetchResidentBanners,
} from './Services/PromotionBannerSlices';
import { showToast } from '../../services/helper';

const PromotionBannerScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<SCREENPARAMS>>();
  const dispatch = useAppDispatch();

  const societyId = useAppSelector(selectSocietyId);
  const banners = useAppSelector(selectResidentBanners);
  const bannersLoading = useAppSelector(selectResidentBannersLoading);
  const deletingBannerId = useAppSelector(selectDeletingResidentBannerId);

  useFocusEffect(
    useCallback(() => {
      dispatch(fetchResidentBanners(societyId));
    }, [dispatch, societyId]),
  );

  const handleOpenUpload = () => {
    navigation.navigate(ADD_PROMOTION_BANNER_SCREEN, {
      onAddBanner: () => {
        dispatch(fetchResidentBanners(societyId));
      },
    });
  };

  const handleEditBanner = (banner: PromotionBannerItem) => {
    navigation.navigate(ADD_PROMOTION_BANNER_SCREEN, {
      banner,
      onAddBanner: () => {
        dispatch(fetchResidentBanners(societyId));
      },
    });
  };

  const handleDeleteBanner = (banner: PromotionBannerItem) => {
    Alert.alert('Remove Banner', `Remove "${banner.title}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          try {
            await dispatch(
              deleteResidentBanner({
                societyId,
                bannerId: banner.id,
              }),
            ).unwrap();
            showToast({
              type: 'success',
              title: 'Success',
              message: 'Resident banner deleted successfully',
            });
          } catch (error: any) {
            Alert.alert(
              'Delete failed',
              typeof error === 'string'
                ? error
                : error?.message || 'Failed to delete banner.',
            );
          }
        },
      },
    ]);
  };

  const handleOpenLink = (url: string) => {
    Linking.openURL(url).catch(() => {
      Alert.alert('Redirect URL', url);
    });
  };

  return (
    <View style={styles.screen}>
      <View style={styles.topContainer}>
        <NoticeHeader
          title="Promotion Banner"
          onBackPress={() => navigation.goBack()}
        />

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>ALL BANNERS</Text>
          <Text style={styles.countText}>({banners.length})</Text>
        </View>
      </View>

      <FlatList
        data={banners}
        keyExtractor={item => String(item.id)}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={bannersLoading && banners.length > 0}
            onRefresh={() => {
              dispatch(fetchResidentBanners(societyId));
            }}
            tintColor={COLORS.greenPrimary}
          />
        }
        renderItem={({ item }) => {
          const previewUri = item.bannerImageMobile || item.bannerImage;
          const isActive = item.status === 'active';

          return (
            <View
              style={[
                styles.bannerCard,
                !isActive && styles.inactiveBannerCard,
              ]}
            >
              {previewUri ? (
                <Image
                  source={{ uri: previewUri }}
                  style={[
                    styles.bannerImage,
                    !isActive && styles.inactiveBannerImage,
                  ]}
                  resizeMode="cover"
                />
              ) : (
                <View style={styles.bannerPlaceholder}>
                  <VectorIcon
                    type="Feather"
                    name="image"
                    size={wp(7)}
                    color={COLORS.mutedText}
                  />
                </View>
              )}

              <View style={styles.cardBody}>
                <View style={styles.titleRow}>
                  <Text style={styles.bannerTitle} numberOfLines={1}>
                    {item.title}
                  </Text>
                  <View
                    style={[
                      styles.statusBadge,
                      isActive ? styles.activeBadge : styles.inactiveBadge,
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusBadgeText,
                        isActive ? styles.activeText : styles.inactiveText,
                      ]}
                    >
                      {isActive ? 'Active' : 'Inactive'}
                    </Text>
                  </View>
                </View>

                <Text style={styles.descriptionText} numberOfLines={2}>
                  {item.description}
                </Text>

                <View style={styles.metaRow}>
                  <Text style={styles.metaText}>
                    Order: #{item.displayOrder}
                  </Text>
                  <Text style={styles.metaText}>
                    {item.startDate || item.endDate
                      ? `${
                          item.startDate
                            ? moment(item.startDate).format('DD MMM YYYY')
                            : '—'
                        } → ${
                          item.endDate
                            ? moment(item.endDate).format('DD MMM YYYY')
                            : '—'
                        }`
                      : 'No schedule'}
                  </Text>
                </View>

                <View style={styles.footerRow}>
                  {item.redirectUrl ? (
                    <TouchableOpacity
                      activeOpacity={0.7}
                      onPress={() => handleOpenLink(item.redirectUrl!)}
                      style={styles.linkRow}
                    >
                      <VectorIcon
                        type="Feather"
                        name="link"
                        size={wp(3.4)}
                        color={COLORS.greenPrimary}
                      />
                      <Text style={styles.linkText} numberOfLines={1}>
                        {item.redirectUrl}
                      </Text>
                    </TouchableOpacity>
                  ) : (
                    <View style={styles.linkRow}>
                      <Text style={styles.noLinkText}>No redirect URL</Text>
                    </View>
                  )}

                  <View style={styles.cardActions}>
                    <TouchableOpacity
                      activeOpacity={0.7}
                      onPress={() => handleEditBanner(item)}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    >
                      <VectorIcon
                        type="Feather"
                        name="edit-2"
                        size={wp(4.2)}
                        color={COLORS.darkText}
                      />
                    </TouchableOpacity>

                    {String(deletingBannerId) === String(item.id) ? (
                      <ActivityIndicator
                        size="small"
                        color={COLORS.badgeUrgentText}
                      />
                    ) : (
                      <TouchableOpacity
                        activeOpacity={0.7}
                        onPress={() => handleDeleteBanner(item)}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      >
                        <VectorIcon
                          type="Feather"
                          name="trash-2"
                          size={wp(4.4)}
                          color={COLORS.badgeUrgentText}
                        />
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              </View>
            </View>
          );
        }}
        ListEmptyComponent={
          bannersLoading ? (
            <View style={styles.emptyState}>
              <ActivityIndicator size="large" color={COLORS.greenPrimary} />
            </View>
          ) : (
            <View style={styles.emptyState}>
              <VectorIcon
                type="MaterialCommunityIcons"
                name="image-outline"
                size={wp(10)}
                color={COLORS.mutedText}
              />
              <Text style={styles.emptyTitle}>No promotion banners yet</Text>
              <Text style={styles.emptySubtitle}>
                Tap Add Banner below to upload a new resident banner.
              </Text>
            </View>
          )
        }
      />

      <View style={styles.bottomBar}>
        <SubmitButton
          title="Add Banner"
          onPress={handleOpenUpload}
          containerStyle={styles.bottomBtnContainer}
          buttonStyle={styles.bottomBtn}
        />
      </View>
    </View>
  );
};

export default PromotionBannerScreen;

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
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: hp(1.2),
    marginBottom: hp(1),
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
    color: COLORS.darkText,
  },
  listContent: {
    flexGrow: 1,
    paddingHorizontal: wp(5),
    paddingBottom: hp(2),
  },
  bannerCard: {
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    borderRadius: wp(3.5),
    backgroundColor: COLORS.white,
    overflow: 'hidden',
    marginBottom: hp(1.8),
  },
  inactiveBannerCard: {
    backgroundColor: COLORS.statCardBorder,
  },
  bannerImage: {
    width: '100%',
    height: hp(16),
    backgroundColor: COLORS.lightGrey,
  },
  inactiveBannerImage: {
    opacity: 0.7,
  },
  bannerPlaceholder: {
    width: '100%',
    height: hp(16),
    backgroundColor: COLORS.lightGrey,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardBody: {
    padding: wp(3.8),
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: wp(2),
  },
  bannerTitle: {
    flex: 1,
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
  },
  statusBadge: {
    paddingHorizontal: wp(2.8),
    paddingVertical: hp(0.35),
    borderRadius: wp(4),
  },
  activeBadge: {
    backgroundColor: COLORS.approvalChipActiveBg,
  },
  inactiveBadge: {
    backgroundColor: COLORS.lightGrey,
  },
  statusBadgeText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.vtiny + 1,
  },
  activeText: {
    color: COLORS.badgeGreenText,
  },
  inactiveText: {
    color: COLORS.textSecondary,
  },
  descriptionText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.textSecondary,
    marginTop: hp(0.5),
    lineHeight: hp(2.1),
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: hp(1),
    paddingTop: hp(0.8),
    borderTopWidth: 1,
    borderStyle: 'dashed',
    borderColor: COLORS.dashedBorder,
  },
  metaText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.vtiny + 1,
    color: COLORS.textSecondary,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: hp(1),
    gap: wp(3),
  },
  cardActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(3.5),
  },
  linkRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(1.5),
  },
  linkText: {
    flex: 1,
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.greenPrimary,
  },
  noLinkText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: COLORS.mutedText,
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
    paddingHorizontal: wp(8),
  },
  bottomBar: {
    paddingHorizontal: wp(5),
    paddingTop: hp(1.2),
    paddingBottom: hp(2.4),
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.cardBorder,
  },
  bottomBtnContainer: {
    paddingTop: 0,
  },
  bottomBtn: {
    borderRadius: wp(3.5),
    backgroundColor: COLORS.darkBtn,
  },
});
