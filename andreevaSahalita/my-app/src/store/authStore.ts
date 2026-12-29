import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

type User = { id?: number; username: string };

type AuthState = {
    user: User | null;
    token: string | null;
    hasHydrated: boolean;
    login: (username: string, password: string) => Promise<void>;
    register: (username: string, password: string) => Promise<void>;
    logout: () => void;
};

// Учебная авторизация (заглушка, как в LoginScreen).
// Если позже появится реальный API — замени тело login/register на api.login/api.register.
async function fakeLogin(username: string, password: string) {
    if (!username.trim() || !password.trim()) {
        throw new Error('Empty username or password');
    }
    return { user: { username }, token: `token-${username}-${Date.now()}` };
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            user: null,
            token: null,
            hasHydrated: false,

            login: async (username, password) => {
                const { user, token } = await fakeLogin(username, password);
                set({ user, token });
            },

            register: async (username, password) => {
                const { user, token } = await fakeLogin(username, password);
                set({ user, token });
            },

            logout: () => set({ user: null, token: null }),
        }),
        {
            name: 'auth',
            storage: createJSONStorage(() => AsyncStorage),
            partialize: (s) => ({ user: s.user, token: s.token }),
            onRehydrateStorage: () => () => {
                useAuthStore.setState({ hasHydrated: true });
            },
        }
    )
);