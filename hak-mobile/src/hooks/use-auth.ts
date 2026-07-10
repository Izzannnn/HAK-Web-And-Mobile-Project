import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { router } from 'expo-router';
import { Platform } from 'react-native';
import api from '@/lib/api';
import { saveToken, getToken, clearAuth, saveUser, getUser } from '@/lib/auth';

export interface User {
  id: number;
  username: string;
  email: string;
  role: 'user' | 'admin' | 'super_admin';
}

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  register: (username: string, email: string, password: string) => Promise<void>;
}

export const AuthContext = createContext<AuthState>({
  user: null,
  token: null,
  isLoading: true,
  isAuthenticated: false,
  login: async () => {},
  logout: async () => {},
  register: async () => {},
});

export function useAuth() {
  return useContext(AuthContext);
}

export function useAuthState(): AuthState {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  // Flag untuk tau apakah ini restore session atau bukan
  const isRestoringRef = useRef(true);

  useEffect(() => {
    const restoreSession = async () => {
      try {
        const [storedToken, storedUser] = await Promise.all([
          getToken(),
          getUser(),
        ]);
        if (storedToken && storedUser) {
          setToken(storedToken);
          setUser(storedUser as User);
        }
      } finally {
        isRestoringRef.current = false;
        setIsLoading(false);
      }
    };
    restoreSession();
  }, []);

  const login = async (email: string, password: string) => {
    const response = await api.post('/auth/login', { email, password });
    const { token: newToken, user: newUser } = response.data;
    await saveToken(newToken);
    await saveUser(newUser);
    setToken(newToken);
    setUser(newUser);
    router.replace('/(tabs)' as any);
  };

  const logout = async () => {
    await clearAuth();
    setToken(null);
    setUser(null);
    router.replace('/' as any);
  };
  const register = async (username: string, email: string, password: string) => {
    await api.post('/auth/register', { username, email, password });
  };

  return {
    user,
    token,
    isLoading,
    isAuthenticated: !!token,
    login,
    logout,
    register,
  };
}
