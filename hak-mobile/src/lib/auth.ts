import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const TOKEN_KEY = 'hak_token';
const USER_KEY = 'hak_user';

export const saveToken = async (token: string): Promise<void> => {
  await AsyncStorage.setItem(TOKEN_KEY, token);
};

export const getToken = async (): Promise<string | null> => {
  return AsyncStorage.getItem(TOKEN_KEY);
};

export const saveUser = async (user: object): Promise<void> => {
  await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
};

export const getUser = async (): Promise<object | null> => {
  const raw = await AsyncStorage.getItem(USER_KEY);
  return raw ? JSON.parse(raw) : null;
};

export const clearAuth = async (): Promise<void> => {
  if (Platform.OS === 'web') {
    // Di web AsyncStorage pakai prefix @RNCAsyncStorage:
    localStorage.removeItem('@RNCAsyncStorage:' + TOKEN_KEY);
    localStorage.removeItem('@RNCAsyncStorage:' + USER_KEY);
    // Hapus juga tanpa prefix jaga-jaga
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  } else {
    await AsyncStorage.removeItem(TOKEN_KEY);
    await AsyncStorage.removeItem(USER_KEY);
  }
};