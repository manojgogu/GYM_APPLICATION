import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { ApiError } from '@/types';

const TOKEN_KEY = 'gym_access_token';
const REFRESH_KEY = 'gym_refresh_token';

export const tokenStore = {
  getAccessToken: () => localStorage.getItem(TOKEN_KEY),
  getRefreshToken: () => localStorage.getItem(REFRESH_KEY),
  setTokens: (access: string, refresh: string) => {
    localStorage.setItem(TOKEN_KEY, access);
    localStorage.setItem(REFRESH_KEY, refresh);
  },
  clear: () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(REFRESH_KEY);
  },
};

let isRefreshing = false;
let pendingQueue: Array<{
  resolve: (value: unknown) => void;
  reject: (reason?: unknown) => void;
  config: InternalAxiosRequestConfig;
}> = [];

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? '/api';

export const http = axios.create({
  baseURL: apiBaseUrl,
  headers: { 'Content-Type': 'application/json' },
});

http.interceptors.request.use((config) => {
  const token = tokenStore.getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

http.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiError>) => {
    const original = error.config as InternalAxiosRequestConfig | undefined;
    if (!original) return Promise.reject(error);

    const isAuthCall = original.url?.includes('/auth/login') || original.url?.includes('/auth/refresh');
    const status = error.response?.status;

    if (status === 401 && !isAuthCall && !original._retried) {
      original._retried = true;

      const refreshToken = tokenStore.getRefreshToken();
      if (!refreshToken) {
        window.dispatchEvent(new Event('auth:logout'));
        return Promise.reject(error);
      }

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          pendingQueue.push({ config: original, resolve, reject });
        });
      }

      isRefreshing = true;
      try {
        const { data } = await axios.post<{ data: { accessToken: string; refreshToken: string } }>(
          `${apiBaseUrl.replace(/\/$/, '')}/auth/refresh`,
          { refreshToken },
        );
        tokenStore.setTokens(data.data.accessToken, data.data.refreshToken);
        pendingQueue.forEach(({ config, resolve, reject }) => {
          config.headers.Authorization = `Bearer ${data.data.accessToken}`;
          http(config).then(resolve).catch(reject);
        });
        pendingQueue = [];
        original.headers.Authorization = `Bearer ${data.data.accessToken}`;
        return http(original);
      } catch (refreshError) {
        tokenStore.clear();
        pendingQueue.forEach(({ reject }) => reject(refreshError));
        pendingQueue = [];
        window.dispatchEvent(new Event('auth:logout'));
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  },
);

declare module 'axios' {
  export interface InternalAxiosRequestConfig {
    _retried?: boolean;
  }
}

export function getErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    const payload = error.response?.data as ApiError | undefined;
    if (payload?.fieldErrors?.length) return payload.fieldErrors[0];
    if (payload?.message) return payload.message;
    if (error.code === 'ERR_NETWORK') return 'Unable to reach the server. Check your connection.';
  }
  return fallback;
}
