import React, { useEffect, useMemo } from 'react';
import {
  ActivityIndicator,
  Image,
  Platform,
  ScrollView,
  Share,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';
import VectorIcon from '../../components/elements/VectorIcon';
import SubmitButton from '../../components/elements/SubmitButton';
import {
  HELPER_ACCESS_PASS_SCREEN,
  HELPER_APPLICATION_SCREEN,
} from '../../navigations/url';
import { SCREENPARAMS } from '../../navigations/types';
import { useAppDispatch, useAppSelector } from '../../stores/hooks';
import {
  clearDailyHelperPass,
  fetchDailyHelperPass,
} from './Services/DailyHelpSlices';
import {
  selectDailyHelperPass,
  selectDailyHelperPassLoading,
} from './Services/DailyHelpSelectors';

type PassRouteProp = RouteProp<SCREENPARAMS, typeof HELPER_ACCESS_PASS_SCREEN>;

const QR_SIZE = 21;

const isFinderCell = (r: number, c: number): boolean | null => {
  const inTopLeft = r < 7 && c < 7;
  const inTopRight = r < 7 && c >= QR_SIZE - 7;
  const inBottomLeft = r >= QR_SIZE - 7 && c < 7;

  const checkFinder = (lr: number, lc: number): boolean => {
    if (lr === 0 || lr === 6 || lc === 0 || lc === 6) return true;
    if (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4) return true;
    return false;
  };

  if (inTopLeft) return checkFinder(r, c);
  if (inTopRight) return checkFinder(r, c - (QR_SIZE - 7));
  if (inBottomLeft) return checkFinder(r - (QR_SIZE - 7), c);
  return null;
};

const buildQrMatrix = (seedText: string): boolean[][] => {
  let seed = 0;
  for (let i = 0; i < seedText.length; i += 1) {
    seed = (seed * 31 + seedText.charCodeAt(i)) % 999983;
  }

  const matrix: boolean[][] = [];
  for (let r = 0; r < QR_SIZE; r += 1) {
    const row: boolean[] = [];
    for (let c = 0; c < QR_SIZE; c += 1) {
      const finder = isFinderCell(r, c);
      if (finder !== null) {
        row.push(finder);
      } else {
        const val = (seed + r * 17 + c * 29 + r * c) % 7;
        row.push(val === 0 || val === 2 || val === 4);
      }
    }
    matrix.push(row);
  }
  return matrix;
};

const HelperAccessPassScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<SCREENPARAMS>>();
  const route = useRoute<PassRouteProp>();
  const dispatch = useAppDispatch();

  const apiPass = useAppSelector(selectDailyHelperPass);
  const passLoading = useAppSelector(selectDailyHelperPassLoading);

  const assignmentId = route.params?.assignmentId;

  useEffect(() => {
    if (assignmentId) {
      dispatch(fetchDailyHelperPass(assignmentId));
    }
    return () => {
      dispatch(clearDailyHelperPass());
    };
  }, [dispatch, assignmentId]);

  const paramPass = route.params?.passData;

  const passData = useMemo(() => {
    if (apiPass) {
      const role = apiPass.workType
        ? apiPass.workType.charAt(0).toUpperCase() + apiPass.workType.slice(1)
        : paramPass?.role || 'Helper';
      return {
        name: apiPass.helperName,
        role,
        helperId: apiPass.passNumber || `DH-${apiPass.assignmentId}`,
        societyName: apiPass.societyName || paramPass?.societyName || '-',
        workingDays:
          Array.isArray(apiPass.workingDays) && apiPass.workingDays.length > 0
            ? apiPass.workingDays.join(', ')
            : paramPass?.workingDays || '-',
        statusText:
          apiPass.passStatus === 'active'
            ? 'Pass Active'
            : apiPass.passStatus
            ? `Pass ${apiPass.passStatus.charAt(0).toUpperCase()}${apiPass.passStatus.slice(1)}`
            : 'Pass Inactive',
        profileImage: apiPass.profileImage || paramPass?.profileImage,
        qrToken: apiPass.qrToken,
        application: paramPass?.application,
      };
    }

    return (
      paramPass ?? {
        name: '-',
        role: '-',
        helperId: '-',
        societyName: '-',
        workingDays: '-',
        statusText: 'Pass Active',
      }
    );
  }, [apiPass, paramPass]);

  const qrMatrix = useMemo(
    () =>
      buildQrMatrix(
        passData.qrToken || `${passData.helperId}-${passData.name}`,
      ),
    [passData.qrToken, passData.helperId, passData.name],
  );

  const handleSharePass = async () => {
    try {
      await Share.share({
        message: `Resident Access Pass\nName: ${passData.name}\nRole: ${passData.role}\nHelper ID: ${passData.helperId}\nSociety: ${passData.societyName}\nWorking Days: ${passData.workingDays}`,
      });
    } catch {
      // Ignore share cancellation
    }
  };

  const handleViewDetails = () => {
    if (assignmentId || passData.application) {
      navigation.navigate(HELPER_APPLICATION_SCREEN, {
        assignmentId: assignmentId ?? passData.application?.assignmentId,
        application: passData.application,
      });
    } else {
      navigation.goBack();
    }
  };

  if (passLoading && !paramPass && !apiPass) {
    return (
      <View style={styles.screen}>
        <StatusBar
          barStyle="light-content"
          {...(Platform.OS === 'android' ? { backgroundColor: '#121216' } : {})}
        />
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator size="large" color={COLORS.white} />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <StatusBar
        barStyle="light-content"
        {...(Platform.OS === 'android' ? { backgroundColor: '#121216' } : {})}
      />

      <View style={styles.headerRow}>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Go back"
          activeOpacity={0.7}
          onPress={() => navigation.goBack()}
          style={styles.backBtn}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <VectorIcon
            type="Feather"
            name="chevron-left"
            size={wp(6)}
            color={COLORS.white}
          />
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>RESIDENT ACCESS PASS</Text>
          <Text style={styles.headerSubtitle}>Registered household staff</Text>
        </View>

        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {passData.profileImage ? (
          <Image
            source={{ uri: passData.profileImage }}
            style={styles.avatarCircle}
          />
        ) : (
          <View style={styles.avatarPlaceholder}>
            <VectorIcon
              type="Feather"
              name="user"
              size={wp(10)}
              color="#9CA3AF"
            />
          </View>
        )}

        <Text style={styles.nameText}>{passData.name}</Text>
        <Text style={styles.metaText}>
          {passData.role} · Helper ID {passData.helperId}
        </Text>

        <View style={styles.qrCard}>
          <View style={styles.qrGrid}>
            {qrMatrix.map((row, rIdx) => (
              <View key={`row-${rIdx}`} style={styles.qrRow}>
                {row.map((filled, cIdx) => (
                  <View
                    key={`cell-${rIdx}-${cIdx}`}
                    style={[
                      styles.qrCell,
                      filled ? styles.qrCellFilled : styles.qrCellEmpty,
                    ]}
                  />
                ))}
              </View>
            ))}
          </View>
        </View>

        <Text style={styles.statusText}>
          {passData.statusText || 'Pass Active'}
        </Text>

        <View style={styles.infoBlock}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Society</Text>
            <Text style={styles.infoValue}>{passData.societyName}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Working Days</Text>
            <Text style={styles.infoValue}>{passData.workingDays}</Text>
          </View>
        </View>

        <View style={styles.actionsRow}>
          <SubmitButton
            title="View Details"
            variant="outline"
            onPress={handleViewDetails}
            containerStyle={styles.leftBtnContainer}
            buttonStyle={styles.viewDetailsBtn}
            textStyle={styles.viewDetailsText}
          />
          <SubmitButton
            title="Share Pass"
            variant="primary"
            onPress={handleSharePass}
            containerStyle={styles.rightBtnContainer}
            buttonStyle={styles.sharePassBtn}
            textStyle={styles.sharePassText}
          />
        </View>
      </ScrollView>
    </View>
  );
};

export default HelperAccessPassScreen;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#121216',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: wp(5),
    paddingTop: hp(2),
    paddingBottom: hp(1),
  },
  backBtn: {
    width: wp(8),
    alignItems: 'flex-start',
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.l2,
    color: COLORS.white,
    letterSpacing: 0.6,
  },
  headerSubtitle: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xxsmall,
    color: '#A1A1AA',
    marginTop: hp(0.3),
  },
  headerSpacer: {
    width: wp(8),
  },
  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
    paddingHorizontal: wp(5),
    paddingTop: hp(2.5),
    paddingBottom: hp(4),
  },
  avatarCircle: {
    width: wp(27),
    height: wp(27),
    borderRadius: wp(13.5),
    marginBottom: hp(1.8),
  },
  avatarPlaceholder: {
    width: wp(27),
    height: wp(27),
    borderRadius: wp(13.5),
    backgroundColor: '#27272A',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: hp(1.8),
  },
  nameText: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.l1,
    color: COLORS.white,
  },
  metaText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.xsmall,
    color: '#A1A1AA',
    marginTop: hp(0.4),
    marginBottom: hp(2.8),
  },
  qrCard: {
    backgroundColor: COLORS.white,
    borderRadius: wp(4.5),
    padding: wp(4.5),
    marginBottom: hp(1.8),
  },
  qrGrid: {
    width: wp(42),
    height: wp(42),
  },
  qrRow: {
    flex: 1,
    flexDirection: 'row',
  },
  qrCell: {
    flex: 1,
  },
  qrCellFilled: {
    backgroundColor: '#111111',
  },
  qrCellEmpty: {
    backgroundColor: COLORS.white,
  },
  statusText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.paymentSuccessStatusGreen,
    marginBottom: hp(3),
  },
  infoBlock: {
    width: '100%',
    gap: hp(2),
    marginBottom: hp(4.5),
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  infoLabel: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.small,
    color: '#D4D4D8',
  },
  infoValue: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.white,
  },
  actionsRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(3),
    marginTop: 'auto',
  },
  leftBtnContainer: {
    flex: 0.9,
    paddingTop: 0,
  },
  rightBtnContainer: {
    flex: 1.3,
    paddingTop: 0,
  },
  viewDetailsBtn: {
    height: hp(5.6),
    borderRadius: wp(3),
    borderColor: '#71717A',
    backgroundColor: 'transparent',
  },
  viewDetailsText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.white,
  },
  sharePassBtn: {
    height: hp(5.6),
    borderRadius: wp(3),
    backgroundColor: COLORS.white,
  },
  sharePassText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
  },
});
