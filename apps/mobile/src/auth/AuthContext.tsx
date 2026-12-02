import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { logout, refreshTokens, type LoginResult, type User } from '@/api/auth';
import { ApiError } from '@/api/client';
import { secureStorage } from './secureStorage';

type AuthState = {
  status: 'loading' | 'signedOut' | 'signedIn';
  user: User | null;
  isNewUser: boolean;
  signIn: (result: LoginResult) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

// Wraps the whole app so every screen can ask "who is logged in?"
export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthState['status']>('loading');
  const [user, setUser] = useState<User | null>(null);
  const [isNewUser, setIsNewUser] = useState(false);

  // When the app opens: do we have tokens from last time? If so, swap them for fresh ones.
  useEffect(() => {
    (async () => {
      const [token, savedUser] = await Promise.all([secureStorage.get('refreshToken'), secureStorage.get('user')]);
      if (!token || !savedUser) {
        setStatus('signedOut');
        return;
      }

      try {
        const fresh = await refreshTokens(token);
        await saveTokens(fresh.accessToken, fresh.refreshToken);
      } catch (e) {
        // 401 = the server says this login is no longer valid (logged out, expired or stolen)
        if (e instanceof ApiError && e.status === 401) {
          await clearTokens();
          setStatus('signedOut');
          return;
        }
        // Any other problem (e.g. no internet): keep the user logged in and try again next time
      }

      setUser(JSON.parse(savedUser));
      setStatus('signedIn');
    })();
  }, []);

  async function signIn(result: LoginResult) {
    await saveTokens(result.accessToken, result.refreshToken);
    await secureStorage.set('user', JSON.stringify(result.user));
    setUser(result.user);
    setIsNewUser(result.isNewUser);
    setStatus('signedIn');
  }

  async function signOut() {
    const token = await secureStorage.get('refreshToken');
    // Tell the server first. If it fails (e.g. no internet) we still log out on this phone.
    if (token) await logout(token).catch(() => {});
    await clearTokens();
    setUser(null);
    setStatus('signedOut');
  }

  return (
    <AuthContext.Provider value={{ status, user, isNewUser, signIn, signOut }}>{children}</AuthContext.Provider>
  );
}

async function saveTokens(accessToken: string, refreshToken: string) {
  await secureStorage.set('accessToken', accessToken);
  await secureStorage.set('refreshToken', refreshToken);
}

async function clearTokens() {
  await secureStorage.remove('accessToken');
  await secureStorage.remove('refreshToken');
  await secureStorage.remove('user');
}

export function useAuth() {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error('useAuth must be used inside <AuthProvider>');
  return auth;
}
