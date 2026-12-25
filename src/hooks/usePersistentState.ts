import { useCallback, useEffect, useState } from 'react';
import type { AppSettings, LocalePreference, ScanRecord, ThemeMode } from '../types';

const SETTINGS_KEY = 'qrlens.settings';
const LEGACY_THEME_KEY = 'qrlens.theme';
const HISTORY_KEY = 'qrlens.history';
const MAX_HISTORY_ITEMS = 250;

const DEFAULT_SETTINGS: AppSettings = {
  localePreference: 'system',
  theme: 'system',
  autoSave: true,
  sound: true,
  vibrate: true,
};

function isValidLocalePref(value: unknown): value is LocalePreference {
  return value === 'system' || value === 'ru' || value === 'en' || value === 'zh';
}

function isValidTheme(value: unknown): value is ThemeMode {
  return value === 'light' || value === 'dark' || value === 'system';
}

function readStoredSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) {
      const legacyTheme = localStorage.getItem(LEGACY_THEME_KEY);
      return {
        ...DEFAULT_SETTINGS,
        theme: isValidTheme(legacyTheme) ? legacyTheme : 'system',
      };
    }
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return {
      localePreference: isValidLocalePref(parsed.localePreference)
        ? parsed.localePreference
        : 'system',
      theme: isValidTheme(parsed.theme) ? parsed.theme : 'system',
      autoSave: typeof parsed.autoSave === 'boolean' ? parsed.autoSave : true,
      sound: typeof parsed.sound === 'boolean' ? parsed.sound : true,
      vibrate: typeof parsed.vibrate === 'boolean' ? parsed.vibrate : true,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function readStoredHistory(): ScanRecord[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is ScanRecord =>
        item &&
        typeof item.id === 'string' &&
        typeof item.content === 'string' &&
        typeof item.timestamp === 'number',
    );
  } catch {
    return [];
  }
}

export function useAppSettings() {
  const [settings, setSettings] = useState<AppSettings>(readStoredSettings);

  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
      localStorage.setItem(LEGACY_THEME_KEY, settings.theme);
    } catch {
      // Ignore storage quota issues
    }
  }, [settings]);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  return { settings, updateSettings };
}

export function useScanHistory() {
  const [history, setHistory] = useState<ScanRecord[]>(readStoredHistory);

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    } catch {
      // Ignore storage quota issues
    }
  }, [history]);

  const addRecord = useCallback((record: ScanRecord) => {
    setHistory((prev) => {
      // Deduplicate if the exact same content was just recorded as the newest entry
      if (prev.length > 0 && prev[0].content === record.content) {
        const updated = [...prev];
        updated[0] = { ...prev[0], timestamp: record.timestamp, source: record.source };
        return updated;
      }
      return [record, ...prev].slice(0, MAX_HISTORY_ITEMS);
    });
  }, []);

  const removeRecord = useCallback((id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
  }, []);

  return { history, addRecord, removeRecord, clearHistory };
}
