import React from 'react';
import {
  Alert,
  Image,
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { IMAGES } from '../../assets/Images';
import { VectorIcon } from '../../components/elements';
import { SCREENPARAMS } from '../../navigations/types';
import {
  DUES_BY_FLAT_SCREEN,
  PAYMENT_SUCCESS_SCREEN,
} from '../../navigations/url';
import { COLORS, FONTS, FONTSIZE } from '../../utils/font';
import { hp, wp } from '../../utils/helper';

type PaymentSuccessNavigationProp = NativeStackNavigationProp<
  SCREENPARAMS,
  typeof PAYMENT_SUCCESS_SCREEN
>;
type PaymentSuccessRouteProp = RouteProp<
  SCREENPARAMS,
  typeof PAYMENT_SUCCESS_SCREEN
>;

const PaymentSuccessScreen: React.FC = () => {
  const navigation = useNavigation<PaymentSuccessNavigationProp>();
  const route = useRoute<PaymentSuccessRouteProp>();

  const amount = route.params?.amount || '₹8,450';
  const subtitle =
    route.params?.subtitle || 'Your society dues have been paid successfully.';
  const transactionId = route.params?.transactionId || 'TXN-2026-98421';
  const paymentDate = route.params?.paymentDate || '16 Nov 2026';
  const paymentMethod = route.params?.paymentMethod || '₹UPI';
  const status = route.params?.status || 'Paid';

  const handleBackToDues = () => {
    navigation.navigate(DUES_BY_FLAT_SCREEN);
  };

  const handleDownloadReceipt = () => {
    Alert.alert(
      'Receipt Downloaded',
      `Receipt for ${transactionId} (${amount}) has been saved.`,
    );
  };

  return (
    <LinearGradient
      colors={[
        COLORS.paymentSuccessGradStart,
        COLORS.paymentSuccessGradStart,
        COLORS.paymentSuccessGradMid,
        COLORS.paymentSuccessGradEnd,
      ]}
      locations={[0, 0.36, 0.52, 0.72]}
      style={styles.gradientContainer}
    >
      <SafeAreaView style={styles.safeArea}>
        <StatusBar
          barStyle="dark-content"
          {...(Platform.OS === 'android'
            ? { backgroundColor: COLORS.paymentSuccessGradStart }
            : {})}
        />

        {/* Top Back Button */}
        <View style={styles.header}>
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => navigation.goBack()}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            style={styles.backButton}
          >
            <VectorIcon
              type="Feather"
              name="chevron-left"
              size={wp(6)}
              color={COLORS.darkText}
            />
          </TouchableOpacity>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          bounces={false}
        >
          {/* Center Illustration & Summary */}
          <View style={styles.heroSection}>
            <Image
              source={IMAGES.paymentSuccess}
              style={styles.illustration}
              resizeMode="contain"
            />

            <Text style={styles.titleText}>Payment Successful!</Text>
            <Text style={styles.amountText}>{amount}</Text>
            <Text style={styles.subtitleText}>{subtitle}</Text>
          </View>

          {/* Transaction Details */}
          <View style={styles.detailsSection}>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Transaction ID</Text>
              <Text style={styles.detailValue}>{transactionId}</Text>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Payment Date</Text>
              <Text style={styles.detailValue}>{paymentDate}</Text>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Payment Method</Text>
              <Text style={styles.detailValue}>{paymentMethod}</Text>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Status</Text>
              <Text style={styles.statusValue}>{status}</Text>
            </View>
          </View>
        </ScrollView>

        {/* Bottom Action Buttons */}
        <View style={styles.bottomActions}>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={handleBackToDues}
            style={styles.outlineButton}
          >
            <Text style={styles.outlineButtonText}>Back to Dues</Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.85}
            onPress={handleDownloadReceipt}
            style={styles.primaryButton}
          >
            <Text style={styles.primaryButtonText}>Download Receipt</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
};

export default PaymentSuccessScreen;

const styles = StyleSheet.create({
  gradientContainer: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    paddingHorizontal: wp(4.5),
    paddingTop: Platform.OS === 'ios' ? hp(1.2) : 0,
    paddingBottom: hp(0.5),
  },
  backButton: {
    alignSelf: 'flex-start',
    padding: wp(1),
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: wp(5.5),
    paddingBottom: hp(2),
  },
  heroSection: {
    alignItems: 'center',
    marginTop: hp(2.5),
  },
  illustration: {
    width: wp(66),
    height: wp(60),
  },
  titleText: {
    fontFamily: FONTS.SEMI_OUTFIT,
    fontSize: FONTSIZE.l1,
    color: COLORS.darkText,
    marginTop: hp(1),
    textAlign: 'center',
  },
  amountText: {
    fontFamily: FONTS.BOLD_OUTFIT,
    fontSize: FONTSIZE.h2,
    color: COLORS.darkText,
    marginTop: hp(0.6),
    textAlign: 'center',
  },
  subtitleText: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.tiny,
    color: COLORS.textSecondary,
    marginTop: hp(0.8),
    textAlign: 'center',
  },
  detailsSection: {
    marginTop: hp(5),
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: hp(2.4),
  },
  detailLabel: {
    fontFamily: FONTS.REGULAR_OUTFIT,
    fontSize: FONTSIZE.minSmall,
    color: COLORS.textSecondary,
  },
  detailValue: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.minSmall,
    color: COLORS.darkText,
  },
  statusValue: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.minSmall,
    color: COLORS.paymentSuccessStatusGreen,
  },
  bottomActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: wp(5),
    paddingTop: hp(1.5),
    paddingBottom: hp(3),
    gap: wp(3.5),
  },
  outlineButton: {
    flex: 1,
    height: hp(6),
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.darkBtn,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
  },
  outlineButtonText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.darkText,
  },
  primaryButton: {
    flex: 1,
    height: hp(6),
    borderRadius: 14,
    backgroundColor: COLORS.darkBtn,
    justifyContent: 'center',
    alignItems: 'center',
  },
  primaryButtonText: {
    fontFamily: FONTS.MEDIUM_OUTFIT,
    fontSize: FONTSIZE.small,
    color: COLORS.white,
  },
});
