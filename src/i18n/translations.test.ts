import { describe, expect, it, vi } from 'vitest';
import {
  SUPPORTED_LOCALES,
  detectSystemLocale,
  formatScanTimestamp,
  translations,
} from './translations';

function setNavigatorLanguages(languages: string[], language = languages[0] ?? 'en-US') {
  Object.defineProperty(navigator, 'languages', {
    configurable: true,
    value: languages,
  });
  Object.defineProperty(navigator, 'language', {
    configurable: true,
    value: language,
  });
}

describe('detectSystemLocale', () => {
  it('detects Russian, Chinese, and English system languages', () => {
    setNavigatorLanguages(['ru-RU']);
    expect(detectSystemLocale()).toBe('ru');

    setNavigatorLanguages(['zh-Hans-CN']);
    expect(detectSystemLocale()).toBe('zh');

    setNavigatorLanguages(['zh-TW']);
    expect(detectSystemLocale()).toBe('zh');

    setNavigatorLanguages(['en-GB']);
    expect(detectSystemLocale()).toBe('en');
  });

  it('falls back to English when system language is unsupported', () => {
    setNavigatorLanguages(['de-DE', 'fr-FR']);
    expect(detectSystemLocale()).toBe('en');
  });

  it('picks the first supported language in navigator.languages priority order', () => {
    setNavigatorLanguages(['es-ES', 'ru-KZ', 'en-US']);
    expect(detectSystemLocale()).toBe('ru');
  });
});

describe('translations parity', () => {
  it('contains matching top-level keys across all supported locales', () => {
    const baseKeys = Object.keys(translations.en).sort();
    for (const locale of SUPPORTED_LOCALES) {
      expect(Object.keys(translations[locale]).sort()).toEqual(baseKeys);
    }
  });
});

describe('formatScanTimestamp', () => {
  it('formats today and yesterday using localized labels', () => {
    vi.useFakeTimers();
    const now = new Date('2026-12-25T15:30:00');
    vi.setSystemTime(now);

    const todayStr = formatScanTimestamp(new Date('2026-12-25T09:15:00').getTime(), 'ru', translations.ru);
    expect(todayStr).toContain(translations.ru.history.today);

    const yesterdayStr = formatScanTimestamp(new Date('2026-12-24T20:05:00').getTime(), 'en', translations.en);
    expect(yesterdayStr).toContain(translations.en.history.yesterday);

    const olderStr = formatScanTimestamp(new Date('2026-05-10T11:00:00').getTime(), 'zh', translations.zh);
    expect(olderStr).not.toContain(translations.zh.history.today);
    expect(olderStr).not.toContain(translations.zh.history.yesterday);

    vi.useRealTimers();
  });
});
