import React, { useEffect, useMemo } from 'react';
import {ActivityIndicator, ScrollView, StyleSheet, View, Platform } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { COLORS } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import {
  ProfileDetailRow,
  ProfileScreenHeader,
} from '../../components/profile';
import { SCREENPARAMS } from '../../navigations/types';
import { SOCIETY_STRUCTURE_SCREEN } from '../../navigations/url';
import { useAppDispatch, useAppSelector } from '../../stores/hooks';
import { selectSocietyId } from '../Onboarding/Services/Auth.selector';
import {
  fetchAmenities,
  fetchSocietyStructure,
} from '../Onboarding/Register/Services/SocietyRegister.slices';
import {
  selectAmenities,
  selectFetchingSocietyStructure,
  selectSocietyStructure,
} from '../Onboarding/Register/Services/SocietyRegister.selector';

const ProfileSocietyStructureScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<SCREENPARAMS>>();
  const dispatch = useAppDispatch();
  const societyId = useAppSelector(selectSocietyId);
  const structure = useAppSelector(selectSocietyStructure);
  const fetchingStructure = useAppSelector(selectFetchingSocietyStructure);
  const amenitiesList = useAppSelector(selectAmenities);

  useEffect(() => {
    if (societyId) {
      dispatch(fetchSocietyStructure(societyId));
    }
    if (amenitiesList.length === 0) {
      dispatch(fetchAmenities());
    }
  }, [amenitiesList.length, dispatch, societyId]);

  const gateNamesText = useMemo(() => {
    if (!structure?.gates?.length) {
      return '-';
    }
    return (
      structure.gates
        .map(gate =>
          typeof gate === 'string' ? gate : gate.gateName || gate.name || '',
        )
        .filter(Boolean)
        .join(', ') || '-'
    );
  }, [structure?.gates]);

  const amenitiesText = useMemo(() => {
    if (structure?.amenities?.length) {
      const names = structure.amenities
        .map(item => {
          if (typeof item === 'number') {
            return amenitiesList.find(a => a.id === item)?.name || '';
          }
          return item.name || item.amenityName || '';
        })
        .filter(Boolean);
      if (names.length > 0) {
        return names.join(', ');
      }
    }
    if (structure?.amenityIds?.length && amenitiesList.length > 0) {
      const names = structure.amenityIds
        .map(id => amenitiesList.find(a => a.id === id)?.name || '')
        .filter(Boolean);
      if (names.length > 0) {
        return names.join(', ');
      }
    }
    return '-';
  }, [amenitiesList, structure?.amenities, structure?.amenityIds]);

  return (
    <View style={styles.screen}>
      <ProfileScreenHeader
        title="Society Structure"
        onBackPress={() => navigation.goBack()}
        onEditPress={() =>
          navigation.navigate(SOCIETY_STRUCTURE_SCREEN, {
            societyId: societyId ?? undefined,
            fromProfile: true,
          })
        }
      />

      {fetchingStructure && !structure ? (
        <View style={styles.loaderBox}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.rowsGroup}>
            <ProfileDetailRow
              label="Number of Towers or Blocks"
              value={
                structure?.numberOfTowersBlocks !== undefined
                  ? String(structure.numberOfTowersBlocks)
                  : '-'
              }
            />
            <ProfileDetailRow
              label="Total Flats or Houses"
              value={
                structure?.totalFlatsHouses !== undefined
                  ? String(structure.totalFlatsHouses)
                  : '-'
              }
            />
            <ProfileDetailRow
              label="Number of Gates"
              value={
                structure?.numberOfGates !== undefined
                  ? String(structure.numberOfGates)
                  : '-'
              }
            />
            <ProfileDetailRow label="Gate Names" value={gateNamesText} />
            <ProfileDetailRow label="Amenities" value={amenitiesText} />
          </View>
        </ScrollView>
      )}
    </View>
  );
};

export default ProfileSocietyStructureScreen;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  loaderBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    paddingHorizontal: wp(5),
    paddingBottom: hp(5),
    paddingTop: Platform.OS === 'ios' ? hp(2) : 0,
  },
  rowsGroup: {
    gap: hp(0.4),
  },
});
