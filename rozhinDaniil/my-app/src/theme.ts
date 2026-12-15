import { Platform } from 'react-native';

export const colors = {
  background: '#F3F7FB',
  surface: '#FFFFFF',
  surfaceMuted: '#EAF1F7',
  surfaceStrong: '#D9E6EF',
  text: '#102C45',
  textMuted: '#50667A',
  textSoft: '#65798B',
  primary: '#006C78',
  primaryPressed: '#004D57',
  primarySoft: '#D6F2F2',
  border: '#D5E3EC',
  danger: '#B3261E',
  dangerSoft: '#F6DEDC',
  success: '#2F7D5B',
  successSoft: '#DDEDE4',
  tabInactive: '#65798B',
  white: '#FFFFFF',
};

export const fonts = {
  regular: Platform.select({ ios: 'System', android: 'sans-serif', default: 'system-ui' }),
  medium: Platform.select({ ios: 'System', android: 'sans-serif', default: 'system-ui' }),
  semibold: Platform.select({ ios: 'System', android: 'sans-serif', default: 'system-ui' }),
  bold: Platform.select({ ios: 'System', android: 'sans-serif', default: 'system-ui' }),
  extraBold: Platform.select({ ios: 'System', android: 'sans-serif', default: 'system-ui' }),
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
