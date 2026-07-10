import axios from 'axios';
import { getToken, clearAuth } from './auth';

import Constants from 'expo-constants';
import { Platform } from 'react-native';

// Emulator Android pakai 10.0.2.2, HP fisik / iOS pakai IP lokal
const getBaseUrl = () => {
  if (Platform.OS === 'web') {
    return 'http://localhost:5000';
  }
  
  if (__DEV__) {
    const hostUri = Constants.expoConfig?.hostUri;
    if (hostUri) {
      const ip = hostUri.split(':')[0];
      return `http://${ip}:5000`;
    }
    if (Platform.OS === 'android' && !Constants.isDevice) {
      return 'http://10.0.2.2:5000';
    }
  }
  return 'http://172.18.224.1:5000';
};

export const BASE_URL = getBaseUrl();
if (__DEV__) {
  console.log('BASE_URL:', BASE_URL);
}
export const API_URL = `${BASE_URL}/api`;

const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
});

// Request interceptor — tambahkan JWT token ke setiap request
api.interceptors.request.use(
  async (config) => {
    const token = await getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor — handle 401 dengan auto-logout
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      await clearAuth();
      // Event akan ditangkap oleh use-auth hook
    }
    return Promise.reject(error);
  }
);

export default api;
