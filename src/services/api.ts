import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { tokenService } from './tokenService';

// Cambia esta baseURL por la de tu endpoint de MockAPI cuando la tengas lista
export const api = axios.create({
  baseURL: 'https://jsonplaceholder.typicode.com',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Cliente autenticado con inyección de Bearer token y auto-refresh en 401
export const authApi = axios.create({
  baseURL: 'https://dummyjson.com',
  timeout: 12000,
  headers: {
    'Content-Type': 'application/json',
  },
});

interface RetryableConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

type UnauthorizedHandler = () => Promise<void> | void;
let onUnauthorizedCallback: UnauthorizedHandler | null = null;

export function setUnauthorizedHandler(handler: UnauthorizedHandler | null): void {
  onUnauthorizedCallback = handler;
}

authApi.interceptors.request.use(
  async (config) => {
    const accessToken = await tokenService.getAccessToken();
    if (accessToken && config.headers) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

let isRefreshing = false;
let pendingQueue: Array<{
  resolve: (token: string | null) => void;
  reject: (err: unknown) => void;
}> = [];

function processPendingQueue(error: unknown, token: string | null): void {
  pendingQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  pendingQueue = [];
}

authApi.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetryableConfig | undefined;
    const status = error.response?.status;

    if (
      status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      originalRequest.url?.includes('/auth/login') ||
      originalRequest.url?.includes('/auth/refresh')
    ) {
      return Promise.reject(error);
    }

    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        pendingQueue.push({
          resolve: (newToken) => {
            if (newToken && originalRequest.headers) {
              originalRequest.headers.Authorization = `Bearer ${newToken}`;
            }
            resolve(authApi(originalRequest));
          },
          reject,
        });
      });
    }

    originalRequest._retry = true;
    isRefreshing = true;

    try {
      const currentRefreshToken = await tokenService.getRefreshToken();
      if (!currentRefreshToken) {
        throw new Error('No hay refreshToken disponible');
      }

      const refreshResponse = await axios.post<{
        accessToken: string;
        refreshToken: string;
      }>('https://dummyjson.com/auth/refresh', {
        refreshToken: currentRefreshToken,
        expiresInMins: 30,
      });

      const nextTokens = {
        accessToken: refreshResponse.data.accessToken,
        refreshToken: refreshResponse.data.refreshToken ?? currentRefreshToken,
      };

      await tokenService.saveTokens(nextTokens);
      processPendingQueue(null, nextTokens.accessToken);

      if (originalRequest.headers) {
        originalRequest.headers.Authorization = `Bearer ${nextTokens.accessToken}`;
      }
      return authApi(originalRequest);
    } catch (refreshError) {
      processPendingQueue(refreshError, null);
      await tokenService.clearTokens();
      if (onUnauthorizedCallback) {
        await onUnauthorizedCallback();
      }
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  }
);