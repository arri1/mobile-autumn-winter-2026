import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';
import { AuthResponse, AuthUser, getMe, login, register } from '../api';

interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);

  const applySession = useCallback(async (response: AuthResponse) => {
    const me = await getMe(response.token);
    setToken(response.token);
    setUser(me);
  }, []);

  const signIn = useCallback(
    async (email: string, password: string) => {
      const response = await login(email, password);
      await applySession(response);
    },
    [applySession]
  );

  const signUp = useCallback(
    async (email: string, password: string) => {
      const response = await register(email, password);
      await applySession(response);
    },
    [applySession]
  );

  const signOut = useCallback(() => {
    setToken(null);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, token, signIn, signUp, signOut }),
    [user, token, signIn, signUp, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }

  return context;
}
