import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import type { LoginResult, User } from '@/api/auth';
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

  // When the app opens: do we already have tokens saved from last time?
  useEffect(() => {
    (async () => {
      const [token, savedUser] = await Promise.all([secureStorage.get('refreshToken'), secureStorage.get('user')]);
      if (token && savedUser) {
        setUser(JSON.parse(savedUser));
        setStatus('signedIn');
      } else {
        setStatus('signedOut');
      }
    })();
  }, []);

  async function signIn(result: LoginResult) {
    await secureStorage.set('accessToken', result.accessToken);
    await secureStorage.set('refreshToken', result.refreshToken);
    await secureStorage.set('user', JSON.stringify(result.user));
    setUser(result.user);
    setIsNewUser(result.isNewUser);
    setStatus('signedIn');
  }

  async function signOut() {
    // Step 1.6 will also tell the server to cancel the refresh token.
    await secureStorage.remove('accessToken');
    await secureStorage.remove('refreshToken');
    await secureStorage.remove('user');
    setUser(null);
    setStatus('signedOut');
  }

  return (
    <AuthContext.Provider value={{ status, user, isNewUser, signIn, signOut }}>{children}</AuthContext.Provider>
  );
}

export function useAuth() {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error('useAuth must be used inside <AuthProvider>');
  return auth;
}
