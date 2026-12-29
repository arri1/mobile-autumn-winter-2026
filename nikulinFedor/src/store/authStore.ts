import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { authenticate, getSessionUser, isSession, localDemo, SessionExpired, type Session } from '../api';
import sessionStorage from './sessionStorage';

type AuthState = {
  session: Session | null;
  hasHydrated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => void;
};

const storage = createJSONStorage<Pick<AuthState, 'session'>>(() => sessionStorage);

export const useAuthStore = create<AuthState>()(persist(
  (set) => ({
    session: null,
    hasHydrated: false,
    async login(email, password) {
      set({ session: await authenticate('login', email, password) });
    },
    async register(email, password) {
      set({ session: await authenticate('register', email, password) });
    },
    logout: () => set({ session: null }),
  }),
  {
    name: localDemo ? 'campus.demo.v1' : 'campus.session.v1',
    storage,
    partialize: ({ session }) => ({ session }),
    skipHydration: true,
    merge(persisted, current) {
      const session = (persisted as { session?: unknown } | undefined)?.session;
      return { ...current, session: isSession(session) ? session : null };
    },
  },
));

let hydration: Promise<void> | undefined;

export function restoreSession() {
  hydration ??= (async () => {
    try {
      await useAuthStore.persist.rehydrate();
      const { session } = useAuthStore.getState();
      if (session) {
        try {
          const user = await getSessionUser(session.token);
          useAuthStore.setState({ session: { ...session, user } });
        } catch (error) {
          if (error instanceof SessionExpired) useAuthStore.getState().logout();
          // A connection failure should not discard a previously saved session.
        }
      }
    } finally {
      useAuthStore.setState({ hasHydrated: true });
    }
  })();
  return hydration;
}
