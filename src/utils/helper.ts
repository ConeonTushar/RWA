import { Dimensions, PixelRatio, Platform, StatusBar } from 'react-native';

export const { width, height } = Dimensions.get('window');

export const guidelineBaseWidth = 350;
export const guidelineBaseHeight = 812;

export const wp = (widthPercent: string | number) => {
  const elemWidth =
    typeof widthPercent === 'number' ? widthPercent : parseFloat(widthPercent);
  return PixelRatio.roundToNearestPixel((width * elemWidth) / 100);
};

// hp(80) -> 80% of height device screen
export const hp = (heightPercent: string | number) => {
  const elemHeight =
    typeof heightPercent === 'number'
      ? heightPercent
      : parseFloat(heightPercent);
  return PixelRatio.roundToNearestPixel((height * elemHeight) / 100);
};

// Use for fontSize
export const textScale = (fontSize: number, standardScreenHeight = 680) => {
  const standardLength = width > height ? width : height;
  const offset =
    width > height ? 0 : Platform.OS === 'ios' ? 78 : StatusBar.currentHeight;

  const deviceHeight =
    isIphoneXorAbove() || Platform.OS === 'android'
      ? standardLength - Number(offset)
      : standardLength;

  const heightPercent = (fontSize * deviceHeight) / standardScreenHeight;
  return Math.round(heightPercent);
};
export const isIphoneXorAbove = () => {
  return (
    Platform.OS === 'ios' &&
    !Platform.isPad &&
    !Platform.isTV &&
    (height === 812 ||
      width === 812 ||
      height === 896 ||
      width === 896 ||
      width === 390 ||
      height === 844 ||
      width === 390 ||
      height === 852 ||
      width === 428 ||
      height === 926 ||
      width === 428 ||
      height === 932)
  );
};
export const hs = (size: number) => (width / guidelineBaseWidth) * size;
export const vs = (size: number) => (height / guidelineBaseHeight) * size;
export const isAndroid = Platform.OS === 'android';

export const formatCurrency = (amount?: number): string =>
  `₹${(amount ?? 0).toLocaleString('en-IN')}`;

export interface LedgerStatusStyle {
  label: string;
  backgroundColor: string;
  textColor: string;
}

const LEDGER_STATUS_STYLES: Record<number, LedgerStatusStyle> = {
  1: {
    label: 'Due',
    backgroundColor: '#FEF3C7',
    textColor: '#D97706',
  },
  2: {
    label: 'Part Paid',
    backgroundColor: '#FFEDD5',
    textColor: '#C2410C',
  },
  3: {
    label: 'Overdue',
    backgroundColor: '#FEE2E2',
    textColor: '#EF4444',
  },
  4: {
    label: 'Paid',
    backgroundColor: '#E8F8EE',
    textColor: '#16A34A',
  },
  5: {
    label: 'Cancelled',
    backgroundColor: '#E5E7EB',
    textColor: '#6B7280',
  },
  6: {
    label: 'Pending',
    backgroundColor: '#FEF3C7',
    textColor: '#D97706',
  },
};

export const getLedgerStatusStyle = (
  statusId?: number | string,
): LedgerStatusStyle => {
  const id = Number(statusId);
  return LEDGER_STATUS_STYLES[id] ?? LEDGER_STATUS_STYLES[1];
};
