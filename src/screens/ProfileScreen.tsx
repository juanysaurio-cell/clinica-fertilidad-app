import React, { useState } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuthStore } from '../stores/authStore';
import { useSavedStore } from '../stores/savedStore';

export function ProfileScreen() {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const refreshTokens = useAuthStore((state) => state.refreshTokens);
  const savedCount = useSavedStore((state) => state.savedItems.length);

  const [refreshing, setRefreshing] = useState(false);
  const [sessionNotice, setSessionNotice] = useState<string | null>(null);

  const fullName = user
    ? `${user.firstName} ${user.lastName}`.trim()
    : 'Paciente de Fertilidad';

  const handleRefreshSession = async () => {
    setRefreshing(true);
    setSessionNotice(null);
    const ok = await refreshTokens();
    setRefreshing(false);
    setSessionNotice(
      ok
        ? 'Token JWT renovado y almacenado en SecureStore.'
        : 'La sesión expiró; vuelve a iniciar sesión.'
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.profileCard}>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarText}>
              {(user?.firstName?.[0] ?? 'P').toUpperCase()}
              {(user?.lastName?.[0] ?? 'F').toUpperCase()}
            </Text>
          </View>
          <Text style={styles.name}>{fullName}</Text>
          <Text style={styles.email}>{user?.email ?? 'paciente@clinica.com'}</Text>
          <View style={styles.rolePill}>
            <Text style={styles.rolePillText}>
              @{user?.username ?? 'usuario'} ·{' '}
              {user?.role?.toUpperCase() ?? 'PACIENTE'}
            </Text>
          </View>
        </View>

        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Expediente y Seguimiento Clínico</Text>

          <View style={styles.row}>
            <Text style={styles.rowLabel}>Código de historia</Text>
            <Text style={styles.rowValue}>{user?.clinicCode ?? 'CF-0001'}</Text>
          </View>

          <View style={styles.row}>
            <Text style={styles.rowLabel}>Programa activo</Text>
            <Text style={styles.rowValue}>
              {user?.planName ?? 'Programa Integral de Fertilidad FIV+'}
            </Text>
          </View>

          <View style={styles.row}>
            <Text style={styles.rowLabel}>Tratamientos guardados</Text>
            <Text style={styles.rowValue}>{savedCount}</Text>
          </View>

          <View style={[styles.row, styles.lastRow]}>
            <Text style={styles.rowLabel}>Almacenamiento de tokens</Text>
            <Text style={styles.rowValue}>SecureStore (JWT)</Text>
          </View>
        </View>

        <View style={styles.actionsCard}>
          <Pressable
            style={styles.refreshBtn}
            onPress={handleRefreshSession}
            disabled={refreshing}
          >
            {refreshing ? (
              <ActivityIndicator color="#0369A1" />
            ) : (
              <Text style={styles.refreshBtnText}>Refrescar Token JWT</Text>
            )}
          </Pressable>

          {sessionNotice && <Text style={styles.noticeText}>{sessionNotice}</Text>}

          <Pressable
            style={styles.logoutBtn}
            onPress={() => {
              void logout();
            }}
          >
            <Text style={styles.logoutBtnText}>Cerrar Sesión</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  content: { padding: 16, gap: 16 },
  profileCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  avatarCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#E0F2FE',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  avatarText: { fontSize: 22, fontWeight: '800', color: '#0284C7' },
  name: { fontSize: 20, fontWeight: '800', color: '#0F172A' },
  email: { fontSize: 14, color: '#64748B', marginTop: 4 },
  rolePill: {
    marginTop: 10,
    backgroundColor: '#F0F9FF',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#BAE6FD',
  },
  rolePillText: { fontSize: 12, fontWeight: '700', color: '#0369A1' },
  sectionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    gap: 12,
  },
  lastRow: { borderBottomWidth: 0 },
  rowLabel: { fontSize: 13, color: '#64748B', fontWeight: '600' },
  rowValue: {
    fontSize: 13,
    color: '#0F172A',
    fontWeight: '700',
    flexShrink: 1,
    textAlign: 'right',
  },
  actionsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 10,
  },
  refreshBtn: {
    backgroundColor: '#F0F9FF',
    borderWidth: 1,
    borderColor: '#BAE6FD',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  refreshBtnText: { color: '#0369A1', fontWeight: '700', fontSize: 14 },
  noticeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#0369A1',
    textAlign: 'center',
  },
  logoutBtn: {
    backgroundColor: '#DC2626',
    paddingVertical: 13,
    borderRadius: 10,
    alignItems: 'center',
  },
  logoutBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 },
});