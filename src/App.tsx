import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { History, Moon, ScanLine, Settings, Sun } from 'lucide-react';
import { HistoryPanel } from './components/HistoryPanel';
import { OfflineIndicator } from './components/OfflineIndicator';
import { ResultCard } from './components/ResultCard';
import { ScannerPanel } from './components/ScannerPanel';
import { SettingsPanel } from './components/SettingsPanel';
import { useAppSettings, useScanHistory } from './hooks/usePersistentState';
import { detectSystemLocale, translations } from './i18n/translations';
import type { ScanRecord, ScanSource, TabView, ToastMessage, ToastTone } from './types';
import { playScanBeep, triggerScanVibration } from './utils/actions';
import { parseQrContent } from './utils/qrParser';

function createRecordId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `qr-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export default function App() {
  const { settings, updateSettings } = useAppSettings();
  const { history, addRecord, removeRecord, clearHistory } = useScanHistory();

  const systemLocale = useMemo(() => detectSystemLocale(), []);
  const activeLocale =
    settings.localePreference === 'system' ? systemLocale : settings.localePreference;
  const dict = translations[activeLocale];

  const [activeTab, setActiveTab] = useState<TabView>('scanner');
  const [currentResult, setCurrentResult] = useState<ScanRecord | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  const toastTimerRef = useRef<number | null>(null);
  const toastSeqRef = useRef(0);

  // Listen to OS dark mode changes when theme is set to 'system'
  useEffect(() => {
    if (!window.matchMedia) return;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (event: MediaQueryListEvent) => {
      setSystemPrefersDark(event.matches);
    };
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  const isDark =
    settings.theme === 'dark' || (settings.theme === 'system' && systemPrefersDark);

  // Keep <html class="dark"> in sync with resolved theme
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDark]);

  // Keep <html lang="..."> and document title synced with active locale
  useEffect(() => {
    document.documentElement.lang = activeLocale === 'zh' ? 'zh-CN' : activeLocale;
    document.title = `${dict.appName} — ${dict.scanner.title}`;
  }, [activeLocale, dict.appName, dict.scanner.title]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = useCallback((text: string, tone: ToastTone = 'neutral') => {
    const id = ++toastSeqRef.current;
    setToast({ id, text, tone });
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 2800);
  }, []);

  const handleToggleTheme = useCallback(() => {
    updateSettings({ theme: isDark ? 'light' : 'dark' });
  }, [isDark, updateSettings]);

  const handleScan = useCallback(
    (content: string, source: ScanSource) => {
      const parsed = parseQrContent(content);
      const record: ScanRecord = {
        id: createRecordId(),
        content: parsed.raw,
        type: parsed.type,
        source,
        timestamp: Date.now(),
        label: parsed.label,
      };

      setCurrentResult(record);

      if (settings.autoSave) {
        addRecord(record);
      }
      if (settings.sound) {
        playScanBeep();
      }
      if (settings.vibrate) {
        triggerScanVibration();
      }
    },
    [addRecord, settings.autoSave, settings.sound, settings.vibrate],
  );

  const handleSaveManual = useCallback(
    (record: ScanRecord) => {
      addRecord(record);
      showToast(dict.history.itemSaved, 'success');
    },
    [addRecord, dict.history.itemSaved, showToast],
  );

  const handleDeleteRecord = useCallback(
    (id: string) => {
      removeRecord(id);
      setCurrentResult((prev) => (prev?.id === id ? null : prev));
      showToast(dict.history.itemDeleted, 'neutral');
    },
    [dict.history.itemDeleted, removeRecord, showToast],
  );

  const handleClearHistory = useCallback(() => {
    clearHistory();
    showToast(dict.history.historyCleared, 'neutral');
  }, [clearHistory, dict.history.historyCleared, showToast]);

  const isCurrentResultSaved = useMemo(() => {
    if (!currentResult) return false;
    return history.some(
      (item) => item.id === currentResult.id || item.content === currentResult.content,
    );
  }, [currentResult, history]);

  const navItems: { id: TabView; label: string; icon: React.ReactNode }[] = [
    { id: 'scanner', label: dict.nav.scanner, icon: <ScanLine className="h-[22px] w-[22px]" aria-hidden="true" /> },
    { id: 'history', label: dict.nav.history, icon: <History className="h-[22px] w-[22px]" aria-hidden="true" /> },
    { id: 'settings', label: dict.nav.settings, icon: <Settings className="h-[22px] w-[22px]" aria-hidden="true" /> },
  ];

  return (
    <div className="min-h-dvh bg-[#F6F7F9] text-slate-900 transition-colors duration-200 dark:bg-[#0B0D10] dark:text-slate-100">
      {/* Top Bar (3-zone contract: wordmark — nav links — 1 action) */}
      <header className="sticky top-0 z-30 h-12 sm:h-14 border-b border-slate-200/80 bg-[#F6F7F9]/90 backdrop-blur-md dark:border-white/[0.08] dark:bg-[#0B0D10]/90">
        <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => setActiveTab('scanner')}
            className="text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded-md"
          >
            {dict.appName}
          </button>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`relative py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded ${
                    active
                      ? 'text-slate-900 dark:text-slate-100'
                      : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute right-0 -bottom-[17px] left-0 h-[2px] bg-emerald-700 dark:bg-emerald-400" />
                  )}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={handleToggleTheme}
            aria-label={dict.theme.toggle}
            title={dict.theme.toggle}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-600 transition-colors hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/[0.08] dark:hover:text-slate-100 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
          >
            {isDark ? (
              <Sun className="h-[18px] w-[18px]" aria-hidden="true" />
            ) : (
              <Moon className="h-[18px] w-[18px]" aria-hidden="true" />
            )}
          </button>
        </div>
      </header>

      <OfflineIndicator dict={dict} />

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-4 pt-6 pb-24 sm:px-6 md:pb-12 lg:px-8 lg:pt-8">
        {activeTab === 'settings' ? (
          <SettingsPanel
            settings={settings}
            systemLocale={systemLocale}
            historyCount={history.length}
            dict={dict}
            onUpdate={updateSettings}
            onClearHistory={handleClearHistory}
          />
        ) : (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
            {/* Scanner column (visible on desktop always; on mobile only when activeTab === 'scanner') */}
            <div
              className={`flex flex-col gap-6 lg:col-span-7 ${
                activeTab === 'scanner' ? 'block' : 'hidden lg:flex'
              }`}
            >
              <ScannerPanel
                dict={dict}
                onScan={handleScan}
                onNotify={showToast}
              />

              {currentResult && (
                <ResultCard
                  record={currentResult}
                  locale={activeLocale}
                  dict={dict}
                  isSaved={isCurrentResultSaved}
                  onSave={settings.autoSave ? undefined : handleSaveManual}
                  onDelete={isCurrentResultSaved ? handleDeleteRecord : undefined}
                  onClose={() => setCurrentResult(null)}
                  onNotify={showToast}
                />
              )}
            </div>

            {/* History column (side-by-side on desktop; dedicated tab on mobile) */}
            <div
              className={`flex flex-col gap-5 lg:col-span-5 ${
                activeTab === 'history' ? 'block' : 'hidden lg:flex'
              }`}
            >
              {/* On mobile history tab, show selected detail card above the list */}
              {currentResult && activeTab === 'history' && (
                <div className="lg:hidden">
                  <ResultCard
                    record={currentResult}
                    locale={activeLocale}
                    dict={dict}
                    isSaved={isCurrentResultSaved}
                    onSave={settings.autoSave ? undefined : handleSaveManual}
                    onDelete={isCurrentResultSaved ? handleDeleteRecord : undefined}
                    onClose={() => setCurrentResult(null)}
                    onNotify={showToast}
                    compact
                  />
                </div>
              )}

              <HistoryPanel
                records={history}
                locale={activeLocale}
                dict={dict}
                selectedId={currentResult?.id ?? null}
                onSelect={(record) => setCurrentResult(record)}
                onDelete={handleDeleteRecord}
                onClearAll={handleClearHistory}
                onNotify={showToast}
              />
            </div>
          </div>
        )}
      </main>

      {/* Mobile Bottom Tab Bar (56px height + 48px header = 104px, <= 15% of mobile viewport) */}
      <nav
        aria-label="Mobile navigation"
        className="fixed right-0 bottom-0 left-0 z-40 border-t border-slate-200/80 bg-white/92 backdrop-blur-md pb-safe md:hidden dark:border-white/[0.08] dark:bg-[#0E1115]/92"
      >
        <div className="grid h-14 grid-cols-3 items-center">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex h-full flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-500 ${
                  active
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {item.icon}
                <span className="text-[11px] font-medium leading-none whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Non-intrusive toast notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed inset-x-0 bottom-20 z-50 flex justify-center px-4 md:bottom-6"
        >
          <div
            className={`animate-toast-enter max-w-sm rounded-xl px-4 py-2.5 text-center text-sm font-medium shadow-lg ${
              toast.tone === 'error'
                ? 'bg-rose-700 text-white dark:bg-rose-500 dark:text-white'
                : toast.tone === 'success'
                  ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                  : 'bg-slate-800 text-white dark:bg-slate-200 dark:text-slate-900'
            }`}
          >
            {toast.text}
          </div>
        </div>
      )}
    </div>
  );
}
