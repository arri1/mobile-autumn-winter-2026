import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import type { StateStorage } from 'zustand/middleware';

const AUTH_STORE_KEY = 'auth';
const LEGACY_TOKEN_KEY = 'course_api_access_token';

export const secureStoreStorage: StateStorage = {
  async getItem(name) {
    if (Platform.OS === 'web') return null;

    const storedState = await SecureStore.getItemAsync(name);
    if (storedState !== null) return storedState;
    if (name !== AUTH_STORE_KEY) return null;

    const legacyToken = await SecureStore.getItemAsync(LEGACY_TOKEN_KEY);
    if (!legacyToken) return null;

    return JSON.stringify({
      state: { user: null, token: legacyToken },
      version: 0,
    });
  },
  async setItem(name, value) {
    if (Platform.OS === 'web') return;

    await SecureStore.setItemAsync(name, value);
    if (name === AUTH_STORE_KEY) {
      await SecureStore.deleteItemAsync(LEGACY_TOKEN_KEY);
    }
  },
  async removeItem(name) {
    if (Platform.OS === 'web') return;

    await SecureStore.deleteItemAsync(name);
    if (name === AUTH_STORE_KEY) {
      await SecureStore.deleteItemAsync(LEGACY_TOKEN_KEY);
    }
  },
};
