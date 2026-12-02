import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { AuthUser, LoginCredentials, RegisterPayload } from '../types';
import { authService } from '../services/authService';
import { tokenService } from '../services/tokenService';
import { setUnauthorizedHandler } from '../services/api';

interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (credentials: LoginCredentials) => Promise<boolean>;
  register: (payload: RegisterPayload) => Promise<boolean>;
  logout: () => Promise<void>;
  refreshTokens: () => Promise<boolean>;
  clearError: () => void;
}

function extractAuthErrorMessage(err: unknown, fallback: string): string {
  if (axios.isAxiosError(err)) {
    const apiMessage = err.response?.data?.message;
    if (typeof apiMessage === 'string' && apiMessage.trim().length > 0) {
      return apiMessage;
    }
    if (err.response?.status === 400 || err.response?.status === 401) {
      return 'Usuario o contraseña incorrectos.';
    }
    return 'Error de conexión con el servidor de autenticación.';
  }
  if (err instanceof Error && err.message) {
    return err.message;
  }
  return fallback;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      clearError: () => set({ error: null }),

      login: async (credentials) => {
        set({ isLoading: true, error: null });
        try {
          const { user, tokens } = await authService.login(credentials);
          await tokenService.saveTokens(tokens);
          set({
            user,
            isAuthenticated: true,
            isLoading: false,
            error: null,
          });
          return true;
        } catch (err) {
          const message = extractAuthErrorMessage(
            err,
            'No fue posible iniciar sesión en la clínica.'
          );
          set({
            user: null,
            isAuthenticated: false,
            isLoading: false,
            error: message,
          });
          return false;
        }
      },

      register: async (payload) => {
        set({ isLoading: true, error: null });
        try {
          const { user, tokens } = await authService.register(payload);
          await tokenService.saveTokens(tokens);
          set({
            user,
            isAuthenticated: true,
            isLoading: false,
            error: null,
          });
          return true;
        } catch (err) {
          const message = extractAuthErrorMessage(
            err,
            'No fue posible completar el registro.'
          );
          set({
            isLoading: false,
            error: message,
          });
          return false;
        }
      },

      logout: async () => {
        set({ isLoading: true });
        try {
          await tokenService.clearTokens();
        } finally {
          set({
            user: null,
            isAuthenticated: false,
            isLoading: false,
            error: null,
          });
        }
      },

      refreshTokens: async () => {
        try {
          const currentRefresh = await tokenService.getRefreshToken();
          if (!currentRefresh) {
            await get().logout();
            return false;
          }
          const nextTokens = await authService.refreshTokens(currentRefresh);
          await tokenService.saveTokens(nextTokens);
          return true;
        } catch {
          await get().logout();
          return false;
        }
      },
    }),
    {
      name: 'clinica-fertilidad-auth-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

setUnauthorizedHandler(async () => {
  await useAuthStore.getState().logout();
});