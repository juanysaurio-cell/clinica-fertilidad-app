import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  Switch,
  Pressable,
  TextInput,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as SecureStore from 'expo-secure-store';
import { usePreferences, SortOrderOption } from '../hooks/usePreferences';

const SECURE_CLINIC_CODE_KEY = 'clinic_specialist_access_code';

const SORT_OPTIONS: Array<{ value: SortOrderOption; label: string }> = [
  { value: 'default', label: 'Orden clínico por defecto' },
  { value: 'title_asc', label: 'Tratamiento (A - Z)' },
  { value: 'duration_asc', label: 'Duración (menor a mayor)' },
  { value: 'duration_desc', label: 'Duración (mayor a menor)' },
];

const PAGE_SIZE_OPTIONS = [4, 6, 8];

export const SettingsScreen: React.FC = () => {
  const {
    sortOrder,
    setSortOrder,
    compactMode,
    toggleCompactMode,
    itemsPerPage,
    setItemsPerPage,
  } = usePreferences();

  const [accessCodeInput, setAccessCodeInput] = useState('');
  const [hasSavedCode, setHasSavedCode] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    const checkStoredCode = async () => {
      try {
        const stored = await SecureStore.getItemAsync(SECURE_CLINIC_CODE_KEY);
        setHasSavedCode(Boolean(stored));
      } catch {
        setHasSavedCode(false);
      }
    };
    checkStoredCode();
  }, []);

  const handleSaveSecureCode = async () => {
    const clean = accessCodeInput.trim();
    if (!clean) {
      Alert.alert('Código vacío', 'Ingresa un código o PIN de acceso clínico.');
      return;
    }

    try {
      await SecureStore.setItemAsync(SECURE_CLINIC_CODE_KEY, clean);
      setAccessCodeInput('');
      setHasSavedCode(true);
      setStatusMessage('Código de acceso guardado de forma segura en el dispositivo.');
    } catch {
      setStatusMessage('No se pudo guardar el código seguro.');
    }
  };

  const handleVerifySecureCode = async () => {
    try {
      const stored = await SecureStore.getItemAsync(SECURE_CLINIC_CODE_KEY);
      if (stored) {
        setHasSavedCode(true);
        setStatusMessage('Verificado: existe un código de acceso protegido en SecureStore.');
      } else {
        setHasSavedCode(false);
        setStatusMessage('No hay ningún código de acceso registrado actualmente.');
      }
    } catch {
      setStatusMessage('Error al verificar el almacén seguro.');
    }
  };

  const handleDeleteSecureCode = async () => {
    try {
      await SecureStore.deleteItemAsync(SECURE_CLINIC_CODE_KEY);
      setHasSavedCode(false);
      setAccessCodeInput('');
      setStatusMessage('Código de acceso eliminado de SecureStore.');
    } catch {
      setStatusMessage('No se pudo eliminar el código seguro.');
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Preferencias de Lista (MMKV)</Text>
          <Text style={styles.sectionHint}>
            Los cambios se aplican y guardan automáticamente al instante.
          </Text>

          <View style={styles.switchRow}>
            <View style={styles.switchTextGroup}>
              <Text style={styles.label}>Modo compacto</Text>
              <Text style={styles.sublabel}>
                Oculta imagen y descripción en las tarjetas de Inicio.
              </Text>
            </View>
            <Switch
              value={compactMode}
              onValueChange={toggleCompactMode}
              trackColor={{ false: '#CBD5E1', true: '#7DD3FC' }}
              thumbColor={compactMode ? '#0284C7' : '#F8FAFC'}
            />
          </View>

          <Text style={[styles.label, styles.groupSpacing]}>Ordenar tratamientos por</Text>
          <View style={styles.optionsWrap}>
            {SORT_OPTIONS.map((option) => {
              const active = sortOrder === option.value;
              return (
                <Pressable
                  key={option.value}
                  style={[styles.optionChip, active && styles.optionChipActive]}
                  onPress={() => setSortOrder(option.value)}
                >
                  <Text style={[styles.optionText, active && styles.optionTextActive]}>
                    {option.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={[styles.label, styles.groupSpacing]}>
            Tratamientos por página (MMKV)
          </Text>
          <View style={styles.pageRow}>
            {PAGE_SIZE_OPTIONS.map((size) => {
              const active = itemsPerPage === size;
              return (
                <Pressable
                  key={size}
                  style={[styles.pageChip, active && styles.optionChipActive]}
                  onPress={() => setItemsPerPage(size)}
                >
                  <Text style={[styles.optionText, active && styles.optionTextActive]}>
                    {size}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Seguridad Clínica (SecureStore)</Text>
          <Text style={styles.sectionHint}>
            Almacena el PIN o código de especialista cifrado. Nunca se muestra en texto plano.
          </Text>

          <View style={styles.statusBadge}>
            <Text style={styles.statusBadgeText}>
              Estado: {hasSavedCode ? 'Código protegido activo' : 'Sin código guardado'}
            </Text>
          </View>

          <TextInput
            style={styles.input}
            placeholder="Nuevo código o PIN de especialista..."
            placeholderTextColor="#94A3B8"
            value={accessCodeInput}
            onChangeText={setAccessCodeInput}
            secureTextEntry
          />

          <View style={styles.actionsRow}>
            <Pressable style={styles.primaryBtn} onPress={handleSaveSecureCode}>
              <Text style={styles.primaryBtnText}>Guardar</Text>
            </Pressable>
            <Pressable style={styles.secondaryBtn} onPress={handleVerifySecureCode}>
              <Text style={styles.secondaryBtnText}>Verificar</Text>
            </Pressable>
            <Pressable style={styles.dangerBtn} onPress={handleDeleteSecureCode}>
              <Text style={styles.dangerBtnText}>Borrar</Text>
            </Pressable>
          </View>

          {statusMessage && <Text style={styles.feedbackText}>{statusMessage}</Text>}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  content: { padding: 16, gap: 16 },
  section: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: '#0F172A' },
  sectionHint: { fontSize: 13, color: '#64748B', marginTop: 4, marginBottom: 14 },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  switchTextGroup: { flex: 1 },
  label: { fontSize: 14, fontWeight: '700', color: '#1E293B' },
  sublabel: { fontSize: 12, color: '#64748B', marginTop: 2 },
  groupSpacing: { marginTop: 16, marginBottom: 8 },
  optionsWrap: { gap: 8 },
  optionChip: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  optionChipActive: {
    backgroundColor: '#E0F2FE',
    borderColor: '#0284C7',
  },
  optionText: { fontSize: 13, fontWeight: '600', color: '#334155' },
  optionTextActive: { color: '#0369A1', fontWeight: '700' },
  pageRow: { flexDirection: 'row', gap: 10 },
  pageChip: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 10,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  statusBadge: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
  },
  statusBadgeText: { fontSize: 13, fontWeight: '700', color: '#0F172A' },
  input: {
    backgroundColor: '#F1F5F9',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#0F172A',
    marginBottom: 12,
  },
  actionsRow: { flexDirection: 'row', gap: 8 },
  primaryBtn: {
    flex: 1,
    backgroundColor: '#0284C7',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  primaryBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
  secondaryBtn: {
    flex: 1,
    backgroundColor: '#E2E8F0',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  secondaryBtnText: { color: '#1E293B', fontWeight: '700', fontSize: 13 },
  dangerBtn: {
    flex: 1,
    backgroundColor: '#FEE2E2',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  dangerBtnText: { color: '#B91C1C', fontWeight: '700', fontSize: 13 },
  feedbackText: { marginTop: 12, fontSize: 13, fontWeight: '600', color: '#0369A1' },
});