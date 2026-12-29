import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface Settings {
  dark: boolean;
  setDark(value: boolean): void;
}

export const useSettingsStore = create<Settings>()(persist(set => ({
  dark: false,
  setDark: dark => set({ dark }),
}), {
  name: 'mobile.settings',
  skipHydration: true,
  storage: createJSONStorage(() => AsyncStorage),
}));
