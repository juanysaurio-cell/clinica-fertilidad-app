// src/screens/CreateScreen.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useForm, Resolver } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { HomeStackParamList } from '../navigation/types';
import { itemSchema, ItemFormInput, ItemFormData } from '../schemas/itemSchema';
import { useCreateItem } from '../hooks/useItems';
import { FormField } from '../components/FormField';

type Props = NativeStackScreenProps<HomeStackParamList, 'CreateScreen'>;

export const CreateScreen: React.FC<Props> = ({ navigation }) => {
  const [submitError, setSubmitError] = useState<string | null>(null);
  const { mutateAsync: createService, isPending } = useCreateItem();

  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<ItemFormInput, unknown, ItemFormData>({
    resolver: zodResolver(itemSchema) as Resolver<ItemFormInput, unknown, ItemFormData>,
    defaultValues: {
      title: '',
      category: '',
      description: '',
      detailedDescription: '',
      durationWeeks: 4,
    },
    mode: 'onBlur',
  });

  const onSubmit = async (data: ItemFormData) => {
    setSubmitError(null);
    try {
      const created = await createService({
        title: data.title,
        category: data.category,
        description: data.description,
        detailedDescription: data.detailedDescription || undefined,
        durationWeeks: data.durationWeeks,
      });

      Alert.alert(
        'Tratamiento creado',
        `"${created.title}" fue agregado al catálogo de la clínica.`,
        [
          {
            text: 'Ver catálogo',
            onPress: () => navigation.navigate('HomeScreen'),
          },
        ]
      );
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'No se pudo guardar el tratamiento. Intenta nuevamente.';
      setSubmitError(message);
    }
  };

  const busy = isPending || isSubmitting;

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.heading}>Registrar Nuevo Tratamiento</Text>
        <Text style={styles.subheading}>
          Completa los datos clínicos del servicio de fertilidad.
        </Text>

        {submitError && (
          <View style={styles.errorBanner}>
            <Text style={styles.errorBannerText}>{submitError}</Text>
          </View>
        )}

        <FormField
          name="title"
          control={control}
          label="Nombre del tratamiento *"
          placeholder="Ej. Fecundación In Vitro (FIV)"
        />

        <FormField
          name="category"
          control={control}
          label="Categoría clínica *"
          placeholder="Ej. Alta Complejidad"
        />

        <FormField
          name="durationWeeks"
          control={control}
          label="Duración estimada (semanas) *"
          placeholder="Ej. 4"
          isNumeric
        />

        <FormField
          name="description"
          control={control}
          label="Descripción breve *"
          placeholder="Resume el procedimiento y su objetivo clínico..."
          multiline
          numberOfLines={3}
        />

        <FormField
          name="detailedDescription"
          control={control}
          label="Protocolo / Detalle médico (opcional)"
          placeholder="Etapas, exámenes previos o indicaciones..."
          multiline
          numberOfLines={3}
        />

        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            style={[styles.submitBtn, busy && styles.disabledBtn]}
            onPress={() => handleSubmit(onSubmit)()}
            disabled={busy}
          >
            {busy ? (
              <ActivityIndicator size="small" color="#FFF" />
            ) : (
              <Text style={styles.submitText}>Guardar Tratamiento</Text>
            )}
          </Pressable>

          <Pressable
            accessibilityRole="button"
            style={styles.cancelBtn}
            onPress={() => navigation.goBack()}
            disabled={busy}
          >
            <Text style={styles.cancelText}>Cancelar</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  scrollContent: { padding: 16, paddingBottom: 32 },
  heading: { fontSize: 20, fontWeight: '800', color: '#0F172A' },
  subheading: { fontSize: 13, color: '#64748B', marginTop: 4, marginBottom: 16 },
  errorBanner: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    marginBottom: 14,
  },
  errorBannerText: { color: '#DC2626', fontSize: 13, fontWeight: '600' },
  actions: { marginTop: 16, gap: 10 },
  submitBtn: {
    backgroundColor: '#0284C7',
    paddingVertical: 13,
    borderRadius: 10,
    alignItems: 'center',
  },
  disabledBtn: { opacity: 0.6 },
  submitText: { color: '#FFF', fontSize: 15, fontWeight: '700' },
  cancelBtn: {
    backgroundColor: '#E2E8F0',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  cancelText: { color: '#334155', fontSize: 14, fontWeight: '700' },
});