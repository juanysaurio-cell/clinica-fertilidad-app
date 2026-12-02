import { useMMKVBoolean, useMMKVNumber, useMMKVString } from 'react-native-mmkv';
import { storage } from '../storage/mmkv';

export type SortOrderOption =
  | 'default'
  | 'title_asc'
  | 'duration_asc'
  | 'duration_desc';

export const PREFERENCE_KEYS = {
  SORT_ORDER: 'pref.sortOrder',
  COMPACT_MODE: 'pref.compactMode',
  ITEMS_PER_PAGE: 'pref.itemsPerPage',
} as const;

export function usePreferences() {
  const [rawSortOrder, setRawSortOrder] = useMMKVString(
    PREFERENCE_KEYS.SORT_ORDER,
    storage
  );
  const [compactMode, setCompactMode] = useMMKVBoolean(
    PREFERENCE_KEYS.COMPACT_MODE,
    storage
  );
  const [itemsPerPage, setItemsPerPage] = useMMKVNumber(
    PREFERENCE_KEYS.ITEMS_PER_PAGE,
    storage
  );

  const sortOrder: SortOrderOption =
    rawSortOrder === 'title_asc' ||
    rawSortOrder === 'duration_asc' ||
    rawSortOrder === 'duration_desc'
      ? rawSortOrder
      : 'default';

  const setSortOrder = (value: SortOrderOption) => {
    setRawSortOrder(value);
  };

  const toggleCompactMode = (value?: boolean) => {
    setCompactMode(typeof value === 'boolean' ? value : !Boolean(compactMode));
  };

  return {
    sortOrder,
    setSortOrder,
    compactMode: Boolean(compactMode),
    setCompactMode,
    toggleCompactMode,
    itemsPerPage: itemsPerPage ?? 8,
    setItemsPerPage,
  };
}