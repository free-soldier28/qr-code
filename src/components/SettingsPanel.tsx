import { useState } from 'react';
import { Monitor, Moon, Sun, Trash2 } from 'lucide-react';
import { SUPPORTED_LOCALES, type TranslationDict } from '../i18n/translations';
import type { AppSettings, Locale, LocalePreference, ThemeMode } from '../types';
import { PWAInstallButton } from './PWAInstallButton';

interface SettingsPanelProps {
  settings: AppSettings;
  systemLocale: Locale;
  historyCount: number;
  dict: TranslationDict;
  onUpdate: (patch: Partial<AppSettings>) => void;
  onClearHistory: () => void;
}

interface ToggleRowProps {
  title: string;
  hint: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}

function ToggleRow({ title, hint, checked, onChange }: ToggleRowProps) {
  return (
    <div className="flex items-center justify-between gap-4 py-4">
      <div className="min-w-0">
        <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{title}</p>
        <p className="mt-0.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">{hint}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={title}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#14171C] ${
          checked ? 'bg-emerald-700 dark:bg-emerald-500' : 'bg-slate-200 dark:bg-white/15'
        }`}
      >
        <span
          className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform duration-150 ${
            checked ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  );
}

export function SettingsPanel({
  settings,
  systemLocale,
  historyCount,
  dict,
  onUpdate,
  onClearHistory,
}: SettingsPanelProps) {
  const [confirmClear, setConfirmClear] = useState(false);

  const localeOptions: { value: LocalePreference; label: string }[] = [
    { value: 'system', label: dict.settings.followSystem },
    ...SUPPORTED_LOCALES.map((loc) => ({
      value: loc,
      label: dict.settings.languageNames[loc],
    })),
  ];

  const themeOptions: { value: ThemeMode; label: string; icon: React.ReactNode }[] = [
    { value: 'light', label: dict.theme.light, icon: <Sun className="h-4 w-4" aria-hidden="true" /> },
    { value: 'dark', label: dict.theme.dark, icon: <Moon className="h-4 w-4" aria-hidden="true" /> },
    { value: 'system', label: dict.theme.system, icon: <Monitor className="h-4 w-4" aria-hidden="true" /> },
  ];

  return (
    <section aria-label={dict.settings.title} className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
          {dict.settings.title}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          {dict.settings.subtitle}
        </p>
      </div>

      {/* Language section */}
      <div className="rounded-2xl bg-white p-5 sm:p-6 ring-1 ring-slate-200/80 dark:bg-[#14171C] dark:ring-white/10">
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          {dict.settings.languageTitle}
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          {dict.settings.languageHint}
        </p>

        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {localeOptions.map((option) => {
            const active = settings.localePreference === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => onUpdate({ localePreference: option.value })}
                aria-pressed={active}
                className={`min-h-[44px] rounded-xl px-3 py-2 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap truncate focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                  active
                    ? 'bg-emerald-700 text-white dark:bg-emerald-500 dark:text-emerald-950'
                    : 'bg-slate-50 text-slate-800 ring-1 ring-slate-200/80 hover:bg-slate-100 dark:bg-white/[0.04] dark:text-slate-200 dark:ring-white/10 dark:hover:bg-white/[0.08]'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
          {dict.settings.detectedSystem}: {dict.settings.languageNames[systemLocale]}
        </p>
      </div>

      {/* Appearance section */}
      <div className="rounded-2xl bg-white p-5 sm:p-6 ring-1 ring-slate-200/80 dark:bg-[#14171C] dark:ring-white/10">
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          {dict.settings.appearanceTitle}
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          {dict.settings.appearanceHint}
        </p>

        <div className="mt-4 grid grid-cols-3 gap-2">
          {themeOptions.map((option) => {
            const active = settings.theme === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => onUpdate({ theme: option.value })}
                aria-pressed={active}
                className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                  active
                    ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                    : 'bg-slate-50 text-slate-800 ring-1 ring-slate-200/80 hover:bg-slate-100 dark:bg-white/[0.04] dark:text-slate-200 dark:ring-white/10 dark:hover:bg-white/[0.08]'
                }`}
              >
                {option.icon}
                <span>{option.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Scanning behavior toggles */}
      <div className="rounded-2xl bg-white px-5 py-2 sm:px-6 ring-1 ring-slate-200/80 dark:bg-[#14171C] dark:ring-white/10">
        <h2 className="pt-4 pb-1 text-base font-semibold text-slate-900 dark:text-slate-100">
          {dict.settings.scanningTitle}
        </h2>
        <div className="divide-y divide-slate-100 dark:divide-white/[0.06]">
          <ToggleRow
            title={dict.settings.autoSaveTitle}
            hint={dict.settings.autoSaveHint}
            checked={settings.autoSave}
            onChange={(next) => onUpdate({ autoSave: next })}
          />
          <ToggleRow
            title={dict.settings.soundTitle}
            hint={dict.settings.soundHint}
            checked={settings.sound}
            onChange={(next) => onUpdate({ sound: next })}
          />
          <ToggleRow
            title={dict.settings.vibrateTitle}
            hint={dict.settings.vibrateHint}
            checked={settings.vibrate}
            onChange={(next) => onUpdate({ vibrate: next })}
          />
        </div>
      </div>

      {/* Install app (PWA) */}
      <PWAInstallButton dict={dict} variant="card" />

      {/* Local storage management */}
      <div className="rounded-2xl bg-white p-5 sm:p-6 ring-1 ring-slate-200/80 dark:bg-[#14171C] dark:ring-white/10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {dict.settings.storageTitle}
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {dict.settings.storageHint(historyCount)}
            </p>
          </div>

          {historyCount > 0 && !confirmClear && (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-medium text-rose-600 ring-1 ring-rose-200 transition-colors hover:bg-rose-50 dark:text-rose-400 dark:ring-rose-500/30 dark:hover:bg-rose-500/10 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              <span>{dict.settings.clearHistoryButton}</span>
            </button>
          )}
        </div>

        {confirmClear && (
          <div className="mt-4 border-t border-slate-100 pt-4 dark:border-white/[0.06]">
            <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
              {dict.history.clearConfirmTitle}
            </p>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {dict.history.clearConfirmHint}
            </p>
            <div className="mt-3 flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onClearHistory();
                  setConfirmClear(false);
                }}
                className="inline-flex min-h-[38px] items-center justify-center rounded-lg bg-rose-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-rose-700 cursor-pointer whitespace-nowrap"
              >
                {dict.history.confirmDelete}
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="inline-flex min-h-[38px] items-center justify-center rounded-lg bg-slate-100 px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-200 dark:bg-white/[0.08] dark:text-slate-200 cursor-pointer whitespace-nowrap"
              >
                {dict.history.cancel}
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
