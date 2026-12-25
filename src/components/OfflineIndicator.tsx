import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import type { TranslationDict } from '../i18n/translations';

interface OfflineIndicatorProps {
  dict: TranslationDict;
}

export function OfflineIndicator({ dict }: OfflineIndicatorProps) {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="border-b border-amber-300/70 bg-amber-50 px-4 py-2 text-center text-xs font-medium text-amber-950 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-200"
    >
      <span className="inline-flex items-center justify-center gap-1.5">
        <WifiOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{dict.pwa.offlineNotice}</span>
      </span>
    </div>
  );
}
