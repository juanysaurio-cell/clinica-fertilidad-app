import { FertilityService } from '../types';

export type AuthStackParamList = {
  LoginScreen: undefined;
  RegisterScreen: undefined;
};

export type HomeStackParamList = {
  HomeScreen: undefined;
  DetailScreen: { id: string; item?: FertilityService };
  CreateScreen: undefined;
  EditScreen: { id: string; item?: FertilityService };
};

export type RootTabParamList = {
  HomeTab: undefined;
  SavedTab: undefined;
  ProfileTab: undefined;
  SettingsTab: undefined;
};