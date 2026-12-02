import axios from 'axios';
import {
  AuthTokens,
  AuthUser,
  DummyJsonLoginResponse,
  DummyJsonRefreshResponse,
  LoginCredentials,
  RegisterPayload,
} from '../types';

const AUTH_BASE_URL = 'https://dummyjson.com';

const authClient = axios.create({
  baseURL: AUTH_BASE_URL,
  timeout: 12000,
  headers: {
    'Content-Type': 'application/json',
  },
});

function mapToAuthUser(
  raw: Partial<DummyJsonLoginResponse> & {
    id?: number;
    username: string;
    email: string;
    firstName: string;
    lastName: string;
  },
  extra?: Partial<AuthUser>
): AuthUser {
  const numericId =
    typeof raw.id === 'number' && raw.id > 0 ? raw.id : Date.now();
  return {
    id: numericId,
    username: raw.username,
    email: raw.email,
    firstName: raw.firstName,
    lastName: raw.lastName,
    gender: raw.gender ?? 'female',
    image: raw.image,
    role: extra?.role ?? 'paciente',
    planName: extra?.planName ?? 'Programa Integral de Fertilidad FIV+',
    clinicCode: extra?.clinicCode ?? `CF-${String(numericId).padStart(4, '0')}`,
  };
}

export const authService = {
  async login(
    credentials: LoginCredentials
  ): Promise<{ user: AuthUser; tokens: AuthTokens }> {
    const { data } = await authClient.post<DummyJsonLoginResponse>(
      '/auth/login',
      {
        username: credentials.username.trim(),
        password: credentials.password,
        expiresInMins: 30,
      }
    );

    return {
      user: mapToAuthUser(data),
      tokens: {
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
      },
    };
  },

  async register(
    payload: RegisterPayload
  ): Promise<{ user: AuthUser; tokens: AuthTokens }> {
    try {
      const { data } = await authClient.post('/users/add', {
        firstName: payload.firstName.trim(),
        lastName: payload.lastName.trim(),
        username: payload.username.trim(),
        email: payload.email.trim(),
        password: payload.password,
      });

      const demoLogin = await authClient.post<DummyJsonLoginResponse>(
        '/auth/login',
        {
          username: 'emilys',
          password: 'emilyspass',
          expiresInMins: 30,
        }
      );

      const user = mapToAuthUser(
        {
          id: data?.id ?? Date.now(),
          username: payload.username.trim(),
          email: payload.email.trim(),
          firstName: payload.firstName.trim(),
          lastName: payload.lastName.trim(),
          image: data?.image,
        },
        { planName: 'Evaluación Inicial de Fertilidad' }
      );

      return {
        user,
        tokens: {
          accessToken: demoLogin.data.accessToken,
          refreshToken: demoLogin.data.refreshToken,
        },
      };
    } catch {
      const fallbackId = Date.now();
      const user = mapToAuthUser(
        {
          id: fallbackId,
          username: payload.username.trim(),
          email: payload.email.trim(),
          firstName: payload.firstName.trim(),
          lastName: payload.lastName.trim(),
        },
        { planName: 'Evaluación Inicial de Fertilidad' }
      );

      return {
        user,
        tokens: {
          accessToken: `local_access_${fallbackId}`,
          refreshToken: `local_refresh_${fallbackId}`,
        },
      };
    }
  },

  async refreshTokens(refreshToken: string): Promise<AuthTokens> {
    const { data } = await authClient.post<DummyJsonRefreshResponse>(
      '/auth/refresh',
      {
        refreshToken,
        expiresInMins: 30,
      }
    );

    return {
      accessToken: data.accessToken,
      refreshToken: data.refreshToken,
    };
  },

  async getMe(accessToken: string): Promise<AuthUser> {
    const { data } = await authClient.get<DummyJsonLoginResponse>('/auth/me', {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });
    return mapToAuthUser(data);
  },
};