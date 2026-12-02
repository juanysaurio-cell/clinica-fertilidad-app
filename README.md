# Clínica de Fertilidad — Semana 07 (Persistencia Local)

Aplicación móvil desarrollada en React Native y Expo sobre el dominio de **Clínica de Fertilidad** (catálogo de tratamientos de reproducción asistida y diagnóstico, creación/edición de servicios y favoritos).

## Capa de Persistencia Local

1. **MMKV (`src/storage/mmkv.ts`, `src/hooks/usePreferences.ts`, `src/screens/SettingsScreen.tsx`, `src/screens/HomeScreen.tsx`)**
   - Almacenamiento síncrono y reactivo de preferencias del usuario sin `async/await`:
     - `sortOrder` (`useMMKVString`): orden clínico por defecto, título (`A - Z`) o duración en semanas (`asc` / `desc`).
     - `compactMode` (`useMMKVBoolean`): vista compacta en `HomeScreen` ocultando imagen y descripción larga.
     - `itemsPerPage` (`useMMKVNumber`): cantidad máxima de tratamientos mostrados en la lista.
   - Los cambios en `SettingsScreen` se aplican y persisten en tiempo real sin necesidad de botón de guardar.

2. **AsyncStorage (`src/hooks/useItems.ts`, `src/screens/HomeScreen.tsx`)**
   - Caché local de tratamientos en `@clinica_fertilidad:services_cache_v1`.
   - Al consultar con red se actualiza la caché; si la petición de red falla, se recuperan los datos cacheados y `HomeScreen` muestra el banner `"⚠️ Mostrando datos sin red"`.

3. **Expo SecureStore (`src/screens/SettingsScreen.tsx`)**
   - Gestión segura del código/PIN de especialista clínico (`clinic_specialist_access_code`) con acciones de guardar, verificar y borrar.
   - El código sensible nunca se muestra en texto plano en la interfaz, únicamente el estado de confirmación.