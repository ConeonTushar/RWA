import { textScale } from './helper';

export const FONTS = {
  REGULAR_THIN: 'Outfit-Thin',
  REGULAR_OUTFIT: 'Outfit-Regular',
  MEDIUM_OUTFIT: 'Outfit-Medium',
  SEMI_OUTFIT: 'Outfit-SemiBold',
  BOLD_OUTFIT: 'Outfit-Bold',
  EXTRA_BOLD_OUTFIT: 'Outfit-ExtraBold',
  BLACK_OUTFIT: 'Outfit-Black',
};

export const FONTSIZE = {
  h1: textScale(48),
  h2: textScale(32),
  h3: textScale(30),
  h4: textScale(22),
  h5: textScale(20),
  l1: textScale(18),
  l2: textScale(16),
  small: textScale(14),
  minSmall: textScale(13),
  tiny: textScale(12),
  minTiny: textScale(11),
  xsmall: textScale(10),
  xxsmall: textScale(9),
  vtiny: textScale(8),
};

export const COLORS = {
  primary: '#2e4c7e',
  secondary: '#075DA8',
  lightPrimary: '#5186DE',
  white: '#FFFFFF',
  black: '#000000',
  red: '#E53935',
  //inputbox
  lightBlack: '#333',
  lightBlack1: '#222',
  grey: '#DDD',

  // Society theme colors
  greenPrimary: '#0B6A4C',
  greenTitle: '#0F6B4E',
  darkBtn: '#1D1B20',
  darkText: '#0F0F11',
  textSecondary: '#6B7280',
  inputBorder: '#E5E7EB',
  placeholder: '#9CA3AF',
  badgeGreenBg: '#E8F8EE',
  badgeGreenText: '#16A34A',
  avatarBg: '#D9D9D9',
  cardBorder: '#E5E7EB',
  cardBorderSelected: '#0F0F11',
  greyMoon: '#E5E7EB',
  lightGrey: '#F9FAFB',

  // Home & Dashboard colors
  sosRed: '#EA1B28',
  sosCircle: '#E53535',
  sosGradientStart: '#FFD5DC',
  sosGradientMid: '#FFF0F3',
  charcoalText: '#262626',
  statCardBorder: '#F0F0F2',
  statTitleText: '#4B5563',
  mutedText: '#A1A1AA',
  shadowBlack: '#000000',

  // Alert & Badge colors
  badgeUrgentBg: '#FEE2E2',
  badgeUrgentText: '#EF4444',
  badgeWarningBg: '#FFEDD5',
  badgeWarningText: '#C2410C',
  dashedBorder: '#E5E7EB',

  // Approval screen specific colors
  approvalCyanBorder: '#7BD5E2',
  approvalCyanStart: '#F4FBFC',
  approvalCyanEnd: '#CCEBF2',
  approvalPeachBorder: '#F1CBB5',
  approvalPeachStart: '#FFFDFB',
  approvalPeachEnd: '#F6E0D2',
  approvalChipActiveBg: '#D6F5E3',
  approvalChipActiveText: '#0B6A4C',
  approvalAmberBg: '#FEF3C7',
  approvalAmberText: '#D97706',

  // Resident detail screen colors
  applicantMintBorder: '#82D8BE',
  applicantMintStart: '#FFFFFF',
  applicantMintEnd: '#E7FAF2',
  registerGreen: '#16A34A',
  ownerWaitingBg: '#FFEDD5',
  ownerWaitingText: '#EA580C',

  // Payment success screen colors
  paymentSuccessGradStart: '#D8F8E6',
  paymentSuccessGradMid: '#EBFDF2',
  paymentSuccessGradEnd: '#FFFFFF',
  paymentSuccessStatusGreen: '#2DBE60',
};
