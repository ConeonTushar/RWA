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

/**
 * Formats a money value (number or string) with Indian comma grouping (en-IN).
 * Preserves existing suffixes (e.g. "total") and compact units (e.g. "L", "Cr", "K").
 */
export const formatMoneyValue = (
  value?: string | number | null,
  fallback = '₹0',
): string => {
  if (value === null || value === undefined) {
    return fallback;
  }

  if (typeof value === 'number') {
    if (!Number.isFinite(value)) {
      return fallback;
    }
    return `₹${value.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
  }

  const trimmed = value.trim();
  if (!trimmed) {
    return fallback;
  }

  // Match optional ₹ prefix, numeric value (with optional commas/decimals), and optional trailing text
  const match = trimmed.match(
    /^₹?\s*(-?[\d,]+(?:\.\d+)?)\s*(.*)$/,
  );
  if (!match) {
    return trimmed;
  }

  const [, rawNum, suffix] = match;
  // Keep compact suffixes like L, Cr, K attached without reformatting
  if (/^(?:[kKlL]|[cC][rR])\b/.test(suffix)) {
    const cleanNum = rawNum.replace(/,/g, '');
    return `₹${cleanNum}${suffix ? `${suffix.startsWith(' ') ? '' : ''}${suffix}` : ''}`;
  }

  const parsed = Number(rawNum.replace(/,/g, ''));
  if (!Number.isFinite(parsed)) {
    return trimmed;
  }

  const formattedNumber = parsed.toLocaleString('en-IN', {
    maximumFractionDigits: 2,
  });
  return suffix ? `₹${formattedNumber} ${suffix}` : `₹${formattedNumber}`;
};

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
