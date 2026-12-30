import { StyleSheet, useColorScheme } from 'react-native';

// Цвета, отступы и скругления взяты из дизайн-системы Astryx (astryx docs tokens).
// Сама библиотека работает только в браузере, поэтому здесь её значения, а компоненты в src/ui свои.
const light = {
  body: '#F1F4F7', // фон экрана
  surface: '#FFFFFF', // карточки, поля, шапка
  text: '#0A1317',
  textSecondary: '#445564',
  placeholder: '#647685',
  disabled: '#A4B0BC',
  border: '#05365919',
  borderControl: '#CCD3DB', // рамка поля ввода
  neutral: '#0536591A', // второстепенная кнопка
  accent: '#0064E0',
  onAccent: '#FFFFFF',
  accentText: '#0064E0',
  accentMuted: '#0082FB33',
  error: '#E3193B',
  errorText: '#AA071E',
  errorMuted: '#E3193B1F',
  success: '#0D8626',
};

export type Colors = typeof light;

const dark: Colors = {
  body: '#111112',
  surface: '#1F1F22',
  text: '#DFE2E5',
  textSecondary: '#B0B5BB',
  placeholder: '#8C9197',
  disabled: '#6F747C',
  border: '#F2F4F619',
  borderControl: '#494D53',
  neutral: '#DFE2E533',
  accent: '#0171E3',
  onAccent: '#FFFFFF',
  accentText: '#3E9EFB',
  accentMuted: '#0082FB3F',
  error: '#E3193B',
  errorText: '#FFB2B8',
  errorMuted: '#F5394F3F',
  success: '#26A756',
};

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 };
export const radius = { element: 8, container: 12, full: 999 };

export const type = StyleSheet.create({
  title: { fontSize: 28, lineHeight: 34, fontWeight: '700' },
  heading: { fontSize: 20, lineHeight: 26, fontWeight: '600' },
  body: { fontSize: 16, lineHeight: 23 },
  label: { fontSize: 16, lineHeight: 22, fontWeight: '500' },
  small: { fontSize: 13, lineHeight: 18 },
});

export function useColors(): Colors {
  return useColorScheme() === 'dark' ? dark : light;
}

// Стили под обе темы создаются один раз, хук выбирает нужные.
export function makeStyles<T extends StyleSheet.NamedStyles<T>>(build: (c: Colors) => T) {
  const forLight = StyleSheet.create(build(light));
  const forDark = StyleSheet.create(build(dark));
  return () => (useColorScheme() === 'dark' ? forDark : forLight);
}
