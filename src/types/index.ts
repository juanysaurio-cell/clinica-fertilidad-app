export interface FertilityService {
  id: string;
  title: string;
  category: string;
  description: string;
  detailedDescription?: string;
  durationWeeks: number;
  imageUrl?: string;
  isPopular?: boolean;
}

export type Item = FertilityService;
export type CreateItemPayload = Omit<FertilityService, 'id'>;
export type CreateFertilityServiceInput = CreateItemPayload;
export type UpdateItemPayload = Partial<CreateItemPayload>;

export interface AuthUser {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  gender?: string;
  image?: string;
  role?: 'paciente' | 'especialista';
  planName?: string;
  clinicCode?: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface RegisterPayload {
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface DummyJsonLoginResponse {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  gender: string;
  image: string;
  accessToken: string;
  refreshToken: string;
}

export interface DummyJsonRefreshResponse {
  accessToken: string;
  refreshToken: string;
}