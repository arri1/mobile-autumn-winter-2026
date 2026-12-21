import { useSettingsStore } from './store/settingsStore';

export const colors = {
  background: '#F7F3EC',
  surface: '#FFFFFF',
  surfaceMuted: '#F0EAE1',
  surfaceStrong: '#E7DDD0',
  text: '#241F1A',
  textMuted: '#776E63',
  textSoft: '#9A8F83',
  primary: '#B04A32',
  primaryPressed: '#8E3925',
  primarySoft: '#F2DDD5',
  border: '#E6DCCE',
  danger: '#B3261E',
  dangerSoft: '#F6DEDC',
  success: '#2F7D5B',
  successSoft: '#DDEDE4',
  tabInactive: '#9A8F83',
  onPrimary: '#FFFFFF',
};

export type Palette = typeof colors;

const darkColors: Palette = {
  background: '#191715',
  surface: '#262320',
  surfaceMuted: '#332F2B',
  surfaceStrong: '#49413A',
  text: '#FAF4EB',
  textMuted: '#D5C9BC',
  textSoft: '#B9ADA1',
  primary: '#FFAB90',
  primaryPressed: '#EC9175',
  primarySoft: '#553328',
  border: '#51473F',
  danger: '#FF9991',
  dangerSoft: '#522B29',
  success: '#85DEAF',
  successSoft: '#233E31',
  tabInactive: '#B9ADA1',
  onPrimary: '#251712',
};

export function useColors() {
  return useSettingsStore(s => s.dark ? darkColors : colors);
}

export const fonts = {
  regular: 'Manrope_400Regular',
  medium: 'Manrope_500Medium',
  semibold: 'Manrope_600SemiBold',
  bold: 'Manrope_700Bold',
  extraBold: 'Manrope_800ExtraBold',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 40,
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  pill: 999,
};

export const shadows = {
  card: {
    shadowColor: colors.text,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.07,
    shadowRadius: 20,
    elevation: 3,
  },
  floating: {
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 6,
  },
};
