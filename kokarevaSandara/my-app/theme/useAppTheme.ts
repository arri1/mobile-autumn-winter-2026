import { useSettingsStore } from '../src/store/settingsStore';

export type AppTheme = {
  darkMode: boolean;
  bg: string;
  headerBg: string;
  card: string;
  activeTab: string;
  text: string;
  body: string;
  subtext: string;
  muted: string;
  border: string;
  btnBg: string;
  btnText: string;
  cancelBg: string;
  dangerBg: string;
  dangerText: string;
};

const lightTheme: AppTheme = {
  darkMode: false,
  bg: '#ffffff',
  headerBg: '#ffffff',
  card: '#f4f4f5',
  activeTab: '#ffffff',
  text: '#111111',
  body: '#222222',
  subtext: '#333333',
  muted: '#888888',
  border: '#dddddd',
  btnBg: '#111111',
  btnText: '#ffffff',
  cancelBg: '#e4e4e7',
  dangerBg: '#fee2e2',
  dangerText: '#dc2626',
};

const darkTheme: AppTheme = {
  darkMode: true,
  bg: '#121212',
  headerBg: '#18181b',
  card: '#1e1e1e',
  activeTab: '#27272a',
  text: '#f4f4f5',
  body: '#d4d4d8',
  subtext: '#a1a1aa',
  muted: '#71717a',
  border: '#3f3f46',
  btnBg: '#f4f4f5',
  btnText: '#111111',
  cancelBg: '#27272a',
  dangerBg: '#450a0a',
  dangerText: '#f87171',
};

export function useAppTheme(): AppTheme {
  const darkMode = useSettingsStore((state) => state.darkMode);
  return darkMode ? darkTheme : lightTheme;
}
