import React, { useEffect } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../navigation/types';
import { registerSchema, RegisterFormData } from '../schemas/authSchema';
import { FormField } from '../components/FormField';
import { useAuthStore } from '../stores/authStore';

type Props = NativeStackScreenProps<AuthStackParamList, 'RegisterScreen'>;

export function RegisterScreen({ navigation }: Props) {
  const registerUser = useAuthStore((state) => state.register);
  const isLoading = useAuthStore((state) => state.isLoading);
  const error = useAuthStore((state) => state.error);
  const clearError = useAuthStore((state) => state.clearError);

  const { control, handleSubmit } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  useEffect(() => {
    return () => {
      clearError();
    };
  }, [clearError]);

  const onSubmit = async (values: RegisterFormData) => {
    await registerUser(values);
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.formCard}>
          <Text style={styles.title}>Registro de Paciente</Text>
          <Text style={styles.subtitle}>
            Crea tu cuenta para acceder al seguimiento y catálogo de fertilidad.
          </Text>

          <FormField
            name="firstName"
            control={control}
            label="Nombre"
            placeholder="Ej. Valeria"
          />

          <FormField
            name="lastName"
            control={control}
            label="Apellido"
            placeholder="Ej. Mendoza"
          />

          <FormField
            name="username"
            control={control}
            label="Usuario"
            placeholder="Ej. valeria_m"
            autoCapitalize="none"
            autoCorrect={false}
          />

          <FormField
            name="email"
            control={control}
            label="Correo electrónico"
            placeholder="valeria@clinica.com"
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <FormField
            name="password"
            control={control}
            label="Contraseña"
            placeholder="Mínimo 6 caracteres"
            secureTextEntry
            autoCapitalize="none"
          />

          <FormField
            name="confirmPassword"
            control={control}
            label="Confirmar contraseña"
            placeholder="Repite tu contraseña"
            secureTextEntry
            autoCapitalize="none"
          />

          {error && (
            <View style={styles.errorBanner}>
              <Text style={styles.errorBannerText}>{error}</Text>
            </View>
          )}

          <Pressable
            style={[styles.primaryBtn, isLoading && styles.disabledBtn]}
            onPress={() => {
              void handleSubmit(onSubmit)();
            }}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.primaryBtnText}>Registrarme</Text>
            )}
          </Pressable>

          <Pressable
            style={styles.linkBtn}
            onPress={() => navigation.navigate('LoginScreen')}
          >
            <Text style={styles.linkText}>
              ¿Ya tienes cuenta? <Text style={styles.linkBold}>Inicia sesión</Text>
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  content: { padding: 16 },
  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  title: { fontSize: 20, fontWeight: '800', color: '#0F172A' },
  subtitle: { fontSize: 13, color: '#64748B', marginTop: 4, marginBottom: 4 },
  errorBanner: {
    marginTop: 12,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 10,
    padding: 10,
  },
  errorBannerText: { color: '#B91C1C', fontSize: 13, fontWeight: '600' },
  primaryBtn: {
    marginTop: 18,
    backgroundColor: '#0284C7',
    paddingVertical: 13,
    borderRadius: 10,
    alignItems: 'center',
  },
  disabledBtn: { opacity: 0.7 },
  primaryBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 15 },
  linkBtn: { marginTop: 16, alignItems: 'center' },
  linkText: { fontSize: 13, color: '#475569' },
  linkBold: { color: '#0284C7', fontWeight: '700' },
});