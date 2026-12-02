import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { AuthTokens } from '../types';

const ACCESS_TOKEN_KEY = 'clinica_fertilidad_access_token';
const REFRESH_TOKEN_KEY = 'clinica_fertilidad_refresh_token';

async function writeSecure(key: string, value: string): Promise<void> {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(key, value);
    }
    return;
  }
  await SecureStore.setItemAsync(key, value);
}

async function readSecure(key: string): Promise<string | null> {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage.getItem(key);
    }
    return null;
  }
  return await SecureStore.getItemAsync(key);
}

async function removeSecure(key: string): Promise<void> {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(key);
    }
    return;
  }
  await SecureStore.deleteItemAsync(key);
}

export const tokenService = {
  async saveTokens(tokens: AuthTokens): Promise<void> {
    await Promise.all([
      writeSecure(ACCESS_TOKEN_KEY, tokens.accessToken),
      writeSecure(REFRESH_TOKEN_KEY, tokens.refreshToken),
    ]);
  },

  async getAccessToken(): Promise<string | null> {
    return await readSecure(ACCESS_TOKEN_KEY);
  },

  async getRefreshToken(): Promise<string | null> {
    return await readSecure(REFRESH_TOKEN_KEY);
  },

  async getTokens(): Promise<AuthTokens | null> {
    const [accessToken, refreshToken] = await Promise.all([
      readSecure(ACCESS_TOKEN_KEY),
      readSecure(REFRESH_TOKEN_KEY),
    ]);
    if (!accessToken || !refreshToken) {
      return null;
    }
    return { accessToken, refreshToken };
  },

  async clearTokens(): Promise<void> {
    await Promise.all([
      removeSecure(ACCESS_TOKEN_KEY),
      removeSecure(REFRESH_TOKEN_KEY),
    ]);
  },
};