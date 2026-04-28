import { createContext, type ReactNode, useCallback, useEffect, useMemo, useState } from 'react';
import * as authService from '../../services/authService';
import type { AuthSession } from '../../types/auth';

interface AuthContextValue {
  session: AuthSession | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps): JSX.Element {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initializeAuth = async (): Promise<void> => {
      const storedSession = authService.getSession();

      if (!storedSession) {
        setSession(null);
        setIsLoading(false);
        return;
      }

      try {
        const user = await authService.me();
        setSession({
          ...storedSession,
          user
        });
      } catch {
        await authService.logout();
        setSession(null);
      } finally {
        setIsLoading(false);
      }
    };

    void initializeAuth();
  }, []);

  const login = useCallback(async (username: string, password: string): Promise<void> => {
    const newSession = await authService.login({ username, password });
    setSession(newSession);
  }, []);

  const logout = useCallback(async (): Promise<void> => {
    await authService.logout();
    setSession(null);
  }, []);

  const contextValue = useMemo<AuthContextValue>(
    () => ({
      session,
      isAuthenticated: Boolean(session),
      isLoading,
      login,
      logout
    }),
    [isLoading, login, logout, session]
  );

  return <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>;
}
