export type ThemeMode = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';

export const BRAND_PALETTE = {
  primary: '#9FA1FF',
  primaryPressed: '#8789F5',
  secondary: '#B5BAFF',
  lightLavender: '#F0EFFF',
  accent: '#AEE2FF',
  highlight: '#D9F9DF',
  deepPurple: '#292446',
  darkChartSurface: '#25243D',
} as const;

export interface ThemeColors {
  // Brand
  primary: string;
  primaryPressed: string;
  primarySoft: string;
  primaryTextOnBrand: string;
  secondary: string;
  accent: string;
  accentSoft: string;
  highlight: string;
  highlightSoft: string;

  // Surfaces & text
  background: string;
  surface: string;
  surfaceElevated: string;
  surfaceSubtle: string;
  textPrimary: string;
  textMuted: string;
  textSubtle: string;

  // Borders & dividers
  border: string;
  borderSubtle: string;
  divider: string;

  // Semantic financial colors
  income: string;
  incomeSoft: string;
  expense: string;
  expenseSoft: string;
  transfer: string;
  transferSoft: string;
  warning: string;
  warningSoft: string;
  danger: string;
  dangerSoft: string;
  success: string;
  successSoft: string;

  // Controls
  overlay: string;
  tabBarBg: string;
  tabBarBorder: string;
  dockBg: string;
  dockBorder: string;
  dockActiveBg: string;
  dockIcon: string;
  dockIconActive: string;
  gradientLavenderStart: string;
  gradientLavenderEnd: string;
  gradientFeaturedStart: string;
  gradientFeaturedMid: string;
  gradientFeaturedEnd: string;
  darkChartSurface: string;
  darkChartBarDim: string;
  darkChartText: string;
  darkChartTextMuted: string;
  inputBg: string;
  switchTrackOff: string;
}

export const LIGHT_COLORS: ThemeColors = {
  primary: BRAND_PALETTE.primary,
  primaryPressed: BRAND_PALETTE.primaryPressed,
  primarySoft: '#ECECFF',
  primaryTextOnBrand: '#1E1D38',
  secondary: BRAND_PALETTE.secondary,
  accent: BRAND_PALETTE.accent,
  accentSoft: '#E5F5FF',
  highlight: BRAND_PALETTE.highlight,
  highlightSoft: '#EAFCEE',

  background: '#F8F9FF',
  surface: '#FFFFFF',
  surfaceElevated: '#FFFFFF',
  surfaceSubtle: '#F1F2FA',
  textPrimary: '#25243D',
  textMuted: '#85859A',
  textSubtle: '#A0A0B5',

  border: '#E2E4F3',
  borderSubtle: '#EEEFF8',
  divider: '#E8EAF6',

  income: '#24775A',
  incomeSoft: '#E3F5ED',
  expense: '#BB4D63',
  expenseSoft: '#FCEBEE',
  transfer: '#6265AF',
  transferSoft: '#ECECFA',
  warning: '#BC8738',
  warningSoft: '#FDF4E3',
  danger: '#BB4D63',
  dangerSoft: '#FCEBEE',
  success: '#24775A',
  successSoft: '#E3F5ED',

  overlay: 'rgba(20, 21, 38, 0.42)',
  tabBarBg: '#FFFFFF',
  tabBarBorder: '#E6E8F5',
  dockBg: '#1E1F2E',
  dockBorder: '#2E3046',
  dockActiveBg: 'rgba(159, 161, 255, 0.22)',
  dockIcon: '#9E9FB8',
  dockIconActive: '#B5BAFF',
  gradientLavenderStart: '#F0EFFF',
  gradientLavenderEnd: '#E5F5FF',
  gradientFeaturedStart: '#9FA1FF',
  gradientFeaturedMid: '#6C6AD8',
  gradientFeaturedEnd: '#292446',
  darkChartSurface: '#25243D',
  darkChartBarDim: 'rgba(181, 186, 255, 0.16)',
  darkChartText: '#F4F2FF',
  darkChartTextMuted: '#A7A6C5',
  inputBg: '#F4F5FC',
  switchTrackOff: '#D7D9EA',
};

export const DARK_COLORS: ThemeColors = {
  primary: BRAND_PALETTE.primary,
  primaryPressed: '#B0B2FF',
  primarySoft: 'rgba(159, 161, 255, 0.16)',
  primaryTextOnBrand: '#141526',
  secondary: BRAND_PALETTE.secondary,
  accent: BRAND_PALETTE.accent,
  accentSoft: 'rgba(174, 226, 255, 0.14)',
  highlight: BRAND_PALETTE.highlight,
  highlightSoft: 'rgba(217, 249, 223, 0.14)',

  background: '#141526',
  surface: '#22243B',
  surfaceElevated: '#2A2D49',
  surfaceSubtle: '#1B1D31',
  textPrimary: '#F4F2FF',
  textMuted: '#B4B3CF',
  textSubtle: '#7F7FA0',

  border: '#343758',
  borderSubtle: '#2A2D4A',
  divider: '#2E3150',

  // Accessible dark-mode variants
  income: '#4CC99B',
  incomeSoft: 'rgba(76, 201, 155, 0.16)',
  expense: '#F27A90',
  expenseSoft: 'rgba(242, 122, 144, 0.16)',
  transfer: '#9FA1FF',
  transferSoft: 'rgba(159, 161, 255, 0.16)',
  warning: '#E6B35A',
  warningSoft: 'rgba(230, 179, 90, 0.16)',
  danger: '#F27A90',
  dangerSoft: 'rgba(242, 122, 144, 0.16)',
  success: '#4CC99B',
  successSoft: 'rgba(76, 201, 155, 0.16)',

  overlay: 'rgba(8, 9, 18, 0.68)',
  tabBarBg: '#1B1D31',
  tabBarBorder: '#2D304E',
  dockBg: '#181926',
  dockBorder: '#2E304A',
  dockActiveBg: 'rgba(159, 161, 255, 0.24)',
  dockIcon: '#9B9BB5',
  dockIconActive: '#B5BAFF',
  gradientLavenderStart: '#262947',
  gradientLavenderEnd: '#1E253D',
  gradientFeaturedStart: '#7C7EE6',
  gradientFeaturedMid: '#4C4896',
  gradientFeaturedEnd: '#221E3A',
  darkChartSurface: '#1E1F36',
  darkChartBarDim: 'rgba(181, 186, 255, 0.14)',
  darkChartText: '#F4F2FF',
  darkChartTextMuted: '#9B9BB5',
  inputBg: '#191B2E',
  switchTrackOff: '#3A3E63',
};

export const SPACING = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  screenHorizontal: 16,
  sectionGap: 20,
  cardPadding: 16,
} as const;

export const RADII = {
  xs: 6,
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
  pill: 999,
} as const;

export const TYPOGRAPHY = {
  display: { fontSize: 30, lineHeight: 36, fontWeight: '700' as const, letterSpacing: -0.6 },
  h1: { fontSize: 24, lineHeight: 30, fontWeight: '700' as const, letterSpacing: -0.4 },
  h2: { fontSize: 19, lineHeight: 25, fontWeight: '600' as const, letterSpacing: -0.2 },
  h3: { fontSize: 16, lineHeight: 22, fontWeight: '600' as const, letterSpacing: -0.1 },
  body: { fontSize: 14, lineHeight: 20, fontWeight: '400' as const },
  bodyMedium: { fontSize: 14, lineHeight: 20, fontWeight: '500' as const },
  bodySemiBold: { fontSize: 14, lineHeight: 20, fontWeight: '600' as const },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: '400' as const },
  captionMedium: { fontSize: 12, lineHeight: 16, fontWeight: '500' as const },
  label: { fontSize: 11, lineHeight: 14, fontWeight: '600' as const, letterSpacing: 0.4 },
  mono: { fontSize: 14, lineHeight: 20, fontWeight: '600' as const, fontVariant: ['tabular-nums' as const] },
} as const;

export const SHADOWS = {
  none: {
    shadowColor: 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
  subtle: {
    shadowColor: '#25243D',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 1,
  },
  card: {
    shadowColor: '#25243D',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 2,
  },
  floating: {
    shadowColor: '#25243D',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 5,
  },
} as const;

export const SIZES = {
  touchTargetMin: 44,
  buttonSm: 34,
  buttonMd: 44,
  buttonLg: 52,
  inputHeight: 46,
  iconSm: 16,
  iconMd: 20,
  iconLg: 24,
  tabBarHeight: 64,
  dockHeight: 54,
  dockBottomOffset: 12,
  fabSize: 54,
  gridRowHeight: 50,
  gridHeaderHeight: 40,
} as const;

export const Z_INDEX = {
  base: 1,
  sticky: 10,
  dock: 30,
  fab: 40,
  sheet: 60,
  modal: 80,
} as const;

export const ANIMATION = {
  fast: 140,
  normal: 220,
  slow: 320,
  spring: { damping: 20, stiffness: 260, mass: 0.8 },
} as const;
