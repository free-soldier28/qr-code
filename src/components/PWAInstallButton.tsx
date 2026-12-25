import { useState } from 'react';
import { Check, Download, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import type { TranslationDict } from '../i18n/translations';

interface PWAInstallButtonProps {
  dict: TranslationDict;
  variant?: 'inline' | 'card';
}

export function PWAInstallButton({ dict, variant = 'inline' }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled && variant === 'inline') {
    return null;
  }

  const iosModal = showIOSGuide ? (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="ios-install-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
      onClick={() => setShowIOSGuide(false)}
    >
      <div
        className="animate-sheet-enter w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl ring-1 ring-slate-200 dark:bg-[#14171C] dark:ring-white/10"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <h3
            id="ios-install-title"
            className="text-base font-semibold text-slate-900 dark:text-slate-100"
          >
            {dict.pwa.iosGuideTitle}
          </h3>
          <button
            type="button"
            onClick={() => setShowIOSGuide(false)}
            aria-label={dict.pwa.close}
            className="flex h-9 w-9 -mt-1 -mr-1 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.08] dark:hover:text-slate-100 cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <ol className="mt-4 flex flex-col gap-3 text-sm text-slate-700 dark:text-slate-300">
          <li className="flex items-start gap-2.5">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-slate-100 text-xs font-semibold text-slate-700 tabular-nums dark:bg-white/[0.08] dark:text-slate-200">
              1
            </span>
            <span className="inline-flex flex-wrap items-center gap-1">
              {dict.pwa.iosStep1}
              <Share className="inline h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-slate-100 text-xs font-semibold text-slate-700 tabular-nums dark:bg-white/[0.08] dark:text-slate-200">
              2
            </span>
            <span>{dict.pwa.iosStep2}</span>
          </li>
          <li className="flex items-start gap-2.5">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-slate-100 text-xs font-semibold text-slate-700 tabular-nums dark:bg-white/[0.08] dark:text-slate-200">
              3
            </span>
            <span>{dict.pwa.iosStep3}</span>
          </li>
        </ol>

        <button
          type="button"
          onClick={() => setShowIOSGuide(false)}
          className="mt-5 min-h-[44px] w-full rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white cursor-pointer"
        >
          {dict.pwa.close}
        </button>
      </div>
    </div>
  ) : null;

  if (variant === 'card') {
    return (
      <>
        <div className="rounded-2xl bg-white p-5 sm:p-6 ring-1 ring-slate-200/80 dark:bg-[#14171C] dark:ring-white/10">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                {dict.pwa.title}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                {isInstalled ? dict.pwa.installedLabel : dict.pwa.hint}
              </p>
            </div>

            {isInstalled ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400 whitespace-nowrap shrink-0">
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>{dict.pwa.title}</span>
              </span>
            ) : isInstallable ? (
              <button
                type="button"
                onClick={() => void install()}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 dark:bg-emerald-500 dark:text-emerald-950 dark:hover:bg-emerald-400 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>{dict.pwa.installButton}</span>
              </button>
            ) : isIOS ? (
              <button
                type="button"
                onClick={() => setShowIOSGuide(true)}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
              >
                <Smartphone className="h-4 w-4" aria-hidden="true" />
                <span>{dict.pwa.iosButton}</span>
              </button>
            ) : null}
          </div>

          {!isInstalled && !isInstallable && !isIOS && (
            <p className="mt-3 border-t border-slate-100 pt-3 text-xs leading-relaxed text-slate-500 dark:border-white/[0.06] dark:text-slate-400">
              {dict.pwa.browserHint}
            </p>
          )}
        </div>
        {iosModal}
      </>
    );
  }

  // Inline banner/button (auto-hides when not installable and not iOS)
  if (isInstallable) {
    return (
      <>
        <button
          type="button"
          onClick={() => void install()}
          className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-800 dark:bg-emerald-500 dark:text-emerald-950 dark:hover:bg-emerald-400 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{dict.pwa.installButton}</span>
        </button>
        {iosModal}
      </>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-xl bg-white px-3.5 py-2 text-xs font-medium text-slate-800 ring-1 ring-slate-200 transition-colors hover:bg-slate-50 dark:bg-[#14171C] dark:text-slate-100 dark:ring-white/10 dark:hover:bg-white/[0.06] cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
        >
          <Smartphone className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
          <span>{dict.pwa.iosButton}</span>
        </button>
        {iosModal}
      </>
    );
  }

  return null;
}
