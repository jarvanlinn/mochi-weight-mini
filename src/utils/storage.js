import Taro from '@tarojs/taro';

const ENTRIES_KEY = '@mochi_entries';
const SETTINGS_KEY = '@mochi_settings';

const DEFAULT_SETTINGS = {
  unit: 'kg',
  goalWeight: null,
  goalDate: null,
  startWeight: null,
  height: null,
};

// ── Entries ───────────────────────────────────────────────

export const getEntries = () => {
  try {
    const raw = Taro.getStorageSync(ENTRIES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
};

export const saveEntry = (entry) => {
  const entries = getEntries();
  const newEntry = {
    id: Date.now().toString(),
    date: entry.date,
    weight: entry.weight,
    notes: entry.notes || '',
    tags: entry.tags || [],
  };
  Taro.setStorageSync(ENTRIES_KEY, JSON.stringify([...entries, newEntry]));
  return newEntry;
};

export const updateEntry = (entry) => {
  const entries = getEntries();
  Taro.setStorageSync(
    ENTRIES_KEY,
    JSON.stringify(entries.map(e => (e.id === entry.id ? { ...e, ...entry } : e)))
  );
};

export const deleteEntry = (id) => {
  Taro.setStorageSync(
    ENTRIES_KEY,
    JSON.stringify(getEntries().filter(e => e.id !== id))
  );
};

// ── Settings ──────────────────────────────────────────────

export const getSettings = () => {
  try {
    const raw = Taro.getStorageSync(SETTINGS_KEY);
    return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : { ...DEFAULT_SETTINGS };
  } catch { return { ...DEFAULT_SETTINGS }; }
};

export const saveSettings = (partial) => {
  const updated = { ...getSettings(), ...partial };
  Taro.setStorageSync(SETTINGS_KEY, JSON.stringify(updated));
  return updated;
};

export const clearAllData = () => {
  Taro.removeStorageSync(ENTRIES_KEY);
  Taro.removeStorageSync(SETTINGS_KEY);
};
