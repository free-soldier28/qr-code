import { useEffect, useRef, useState } from 'react';
import {
  Bookmark,
  Check,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  Mail,
  MessageSquare,
  Phone,
  QrCode,
  Share2,
  Trash2,
  X,
} from 'lucide-react';
import { formatScanTimestamp, type TranslationDict } from '../i18n/translations';
import type { Locale, ScanRecord } from '../types';
import { copyTextToClipboard, shareQrContent } from '../utils/actions';
import { isSafeActionHref, parseQrContent } from '../utils/qrParser';
import { QrPreview } from './QrPreview';
import { TypeIcon } from './TypeIcon';

interface ResultCardProps {
  record: ScanRecord;
  locale: Locale;
  dict: TranslationDict;
  isSaved: boolean;
  onSave?: (record: ScanRecord) => void;
  onDelete?: (id: string) => void;
  onClose?: () => void;
  onNotify: (text: string, tone?: 'neutral' | 'success' | 'error') => void;
  compact?: boolean;
}

export function ResultCard({
  record,
  locale,
  dict,
  isSaved,
  onSave,
  onDelete,
  onClose,
  onNotify,
  compact = false,
}: ResultCardProps) {
  const [copied, setCopied] = useState(false);
  const [copiedPassword, setCopiedPassword] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showQr, setShowQr] = useState(false);
  const copyTimerRef = useRef<number | null>(null);
  const pwTimerRef = useRef<number | null>(null);

  const parsed = parseQrContent(record.content);

  useEffect(() => {
    setCopied(false);
    setCopiedPassword(false);
    setShowPassword(false);
    setShowQr(false);
  }, [record.id, record.content]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      if (pwTimerRef.current !== null) window.clearTimeout(pwTimerRef.current);
    };
  }, []);

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(record.content);
    if (ok) {
      setCopied(true);
      onNotify(dict.result.copied, 'success');
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 2000);
    } else {
      onNotify(dict.result.copyFailed, 'error');
    }
  };

  const handleCopyPassword = async (password: string) => {
    const ok = await copyTextToClipboard(password);
    if (ok) {
      setCopiedPassword(true);
      onNotify(dict.result.copied, 'success');
      if (pwTimerRef.current !== null) window.clearTimeout(pwTimerRef.current);
      pwTimerRef.current = window.setTimeout(() => setCopiedPassword(false), 2000);
    } else {
      onNotify(dict.result.copyFailed, 'error');
    }
  };

  const handleShare = async () => {
    const outcome = await shareQrContent(record.content, dict.appName);
    if (outcome === 'fallback_copied') {
      onNotify(dict.result.shareFallbackCopied, 'success');
    } else if (outcome === 'failed') {
      onNotify(dict.result.shareFailed, 'error');
    }
  };

  const getPrimaryAction = () => {
    if (!parsed.href || !isSafeActionHref(parsed.href)) return null;
    if (parsed.type === 'url') {
      return { label: dict.result.openLink, icon: <ExternalLink className="h-4 w-4" aria-hidden="true" />, external: true };
    }
    if (parsed.type === 'email') {
      return { label: dict.result.sendEmail, icon: <Mail className="h-4 w-4" aria-hidden="true" />, external: false };
    }
    if (parsed.type === 'phone') {
      return { label: dict.result.callNumber, icon: <Phone className="h-4 w-4" aria-hidden="true" />, external: false };
    }
    if (parsed.type === 'sms') {
      return { label: dict.result.sendSms, icon: <MessageSquare className="h-4 w-4" aria-hidden="true" />, external: false };
    }
    return null;
  };

  const primaryAction = getPrimaryAction();

  return (
    <div
      className={`animate-sheet-enter rounded-2xl bg-white dark:bg-[#14171C] ring-1 ring-slate-200/90 dark:ring-white/10 ${
        compact ? 'p-4 sm:p-5' : 'p-5 sm:p-6'
      }`}
    >
      {/* Header row with unboxed quiet metadata */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700 dark:text-emerald-400">
              <TypeIcon type={parsed.type} className="h-3.5 w-3.5" />
              <span>{dict.types[parsed.type]}</span>
            </span>
            <span aria-hidden="true">·</span>
            <span>{dict.sources[record.source]}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {formatScanTimestamp(record.timestamp, locale, dict)}
            </span>
          </div>
          <h2 className="mt-1.5 break-words text-base sm:text-lg font-semibold text-slate-900 dark:text-slate-100">
            {parsed.type === 'url' && parsed.host ? parsed.host : dict.scanner.latestResult}
          </h2>
        </div>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label={dict.result.close}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.08] dark:hover:text-slate-100 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Structured parsed details */}
      {parsed.wifi && (
        <dl className="mt-4 divide-y divide-slate-100 dark:divide-white/[0.06] border-t border-b border-slate-100 dark:border-white/[0.06] text-sm">
          <div className="flex items-center justify-between gap-4 py-2.5">
            <dt className="text-slate-500 dark:text-slate-400 shrink-0">{dict.result.wifiNetwork}</dt>
            <dd className="min-w-0 truncate font-medium text-slate-900 dark:text-slate-100">
              {parsed.wifi.ssid || '—'}
            </dd>
          </div>
          {parsed.wifi.password && (
            <div className="flex items-center justify-between gap-3 py-2.5">
              <dt className="text-slate-500 dark:text-slate-400 shrink-0">{dict.result.wifiPassword}</dt>
              <dd className="flex min-w-0 items-center gap-1.5">
                <span className="truncate font-mono text-xs sm:text-sm text-slate-900 dark:text-slate-100">
                  {showPassword ? parsed.wifi.password : '••••••••••'}
                </span>
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? dict.result.hidePassword : dict.result.showPassword}
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.08] dark:hover:text-slate-100 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => void handleCopyPassword(parsed.wifi!.password)}
                  aria-label={dict.result.copyPassword}
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.08] dark:hover:text-slate-100 cursor-pointer"
                >
                  {copiedPassword ? (
                    <Check className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </button>
              </dd>
            </div>
          )}
          <div className="flex items-center justify-between gap-4 py-2.5">
            <dt className="text-slate-500 dark:text-slate-400 shrink-0">{dict.result.wifiSecurity}</dt>
            <dd className="font-medium text-slate-900 dark:text-slate-100">
              {parsed.wifi.encryption === 'NOPASS' ? dict.result.wifiOpen : parsed.wifi.encryption}
            </dd>
          </div>
          {parsed.wifi.hidden && (
            <div className="flex items-center justify-between gap-4 py-2.5">
              <dt className="text-slate-500 dark:text-slate-400 shrink-0">{dict.result.wifiHidden}</dt>
              <dd className="font-medium text-slate-900 dark:text-slate-100">{dict.result.yes}</dd>
            </div>
          )}
        </dl>
      )}

      {parsed.vcard && (
        <dl className="mt-4 divide-y divide-slate-100 dark:divide-white/[0.06] border-t border-b border-slate-100 dark:border-white/[0.06] text-sm">
          {parsed.vcard.name && (
            <div className="flex items-center justify-between gap-4 py-2.5">
              <dt className="text-slate-500 dark:text-slate-400">{dict.result.contactName}</dt>
              <dd className="font-medium text-slate-900 dark:text-slate-100">{parsed.vcard.name}</dd>
            </div>
          )}
          {parsed.vcard.organization && (
            <div className="flex items-center justify-between gap-4 py-2.5">
              <dt className="text-slate-500 dark:text-slate-400">{dict.result.contactOrg}</dt>
              <dd className="text-slate-900 dark:text-slate-100">{parsed.vcard.organization}</dd>
            </div>
          )}
          {parsed.vcard.phone && (
            <div className="flex items-center justify-between gap-4 py-2.5">
              <dt className="text-slate-500 dark:text-slate-400">{dict.result.contactPhone}</dt>
              <dd className="font-mono text-xs sm:text-sm text-slate-900 dark:text-slate-100">{parsed.vcard.phone}</dd>
            </div>
          )}
          {parsed.vcard.email && (
            <div className="flex items-center justify-between gap-4 py-2.5">
              <dt className="text-slate-500 dark:text-slate-400">{dict.result.contactEmail}</dt>
              <dd className="break-all text-slate-900 dark:text-slate-100">{parsed.vcard.email}</dd>
            </div>
          )}
          {parsed.vcard.url && (
            <div className="flex items-center justify-between gap-4 py-2.5">
              <dt className="text-slate-500 dark:text-slate-400">{dict.result.contactWebsite}</dt>
              <dd className="break-all text-slate-900 dark:text-slate-100">{parsed.vcard.url}</dd>
            </div>
          )}
        </dl>
      )}

      {parsed.email && (
        <dl className="mt-4 divide-y divide-slate-100 dark:divide-white/[0.06] border-t border-b border-slate-100 dark:border-white/[0.06] text-sm">
          <div className="flex items-center justify-between gap-4 py-2.5">
            <dt className="text-slate-500 dark:text-slate-400">{dict.result.emailTo}</dt>
            <dd className="break-all font-medium text-slate-900 dark:text-slate-100">{parsed.email.to}</dd>
          </div>
          {parsed.email.subject && (
            <div className="flex items-center justify-between gap-4 py-2.5">
              <dt className="text-slate-500 dark:text-slate-400">{dict.result.emailSubject}</dt>
              <dd className="text-slate-900 dark:text-slate-100">{parsed.email.subject}</dd>
            </div>
          )}
          {parsed.email.body && (
            <div className="flex flex-col gap-1 py-2.5">
              <dt className="text-slate-500 dark:text-slate-400">{dict.result.emailBody}</dt>
              <dd className="whitespace-pre-wrap break-words text-slate-900 dark:text-slate-100">{parsed.email.body}</dd>
            </div>
          )}
        </dl>
      )}

      {parsed.sms && (
        <dl className="mt-4 divide-y divide-slate-100 dark:divide-white/[0.06] border-t border-b border-slate-100 dark:border-white/[0.06] text-sm">
          <div className="flex items-center justify-between gap-4 py-2.5">
            <dt className="text-slate-500 dark:text-slate-400">{dict.result.smsTo}</dt>
            <dd className="font-mono text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100">{parsed.sms.number}</dd>
          </div>
          {parsed.sms.body && (
            <div className="flex flex-col gap-1 py-2.5">
              <dt className="text-slate-500 dark:text-slate-400">{dict.result.smsBody}</dt>
              <dd className="whitespace-pre-wrap break-words text-slate-900 dark:text-slate-100">{parsed.sms.body}</dd>
            </div>
          )}
        </dl>
      )}

      {/* Raw decoded content */}
      <div className="mt-4">
        <div className="mb-1.5 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>{dict.result.rawContent}</span>
          <span className="tabular-nums">
            {record.content.length} {dict.result.characters}
          </span>
        </div>
        <div className="max-h-40 overflow-y-auto rounded-xl bg-slate-50 p-3 font-mono text-xs sm:text-[13px] leading-relaxed text-slate-800 break-all whitespace-pre-wrap dark:bg-black/30 dark:text-slate-200 select-all">
          {record.content}
        </div>
      </div>

      {/* Expandable QR preview */}
      {showQr && (
        <div className="mt-4 flex justify-center py-2">
          <QrPreview value={record.content} size={172} />
        </div>
      )}

      {/* Action buttons — Copy in 1 click, native Share, optional Open / Save / QR / Delete */}
      <div className="mt-5 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => void handleCopy()}
          className={`inline-flex min-h-[44px] flex-1 sm:flex-none items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors active:scale-[0.98] cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
            copied
              ? 'bg-emerald-700 text-white dark:bg-emerald-500 dark:text-emerald-950'
              : 'bg-slate-900 text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white'
          }`}
        >
          {copied ? (
            <Check className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Copy className="h-4 w-4" aria-hidden="true" />
          )}
          <span>{copied ? dict.result.copied : dict.result.copy}</span>
        </button>

        <button
          type="button"
          onClick={() => void handleShare()}
          className="inline-flex min-h-[44px] flex-1 sm:flex-none items-center justify-center gap-2 rounded-xl bg-slate-100 px-4 py-2.5 text-sm font-medium text-slate-900 transition-colors hover:bg-slate-200/80 active:scale-[0.98] dark:bg-white/[0.08] dark:text-slate-100 dark:hover:bg-white/[0.14] cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
        >
          <Share2 className="h-4 w-4 text-slate-600 dark:text-slate-300" aria-hidden="true" />
          <span>{dict.result.share}</span>
        </button>

        {primaryAction && parsed.href && (
          <a
            href={parsed.href}
            target={primaryAction.external ? '_blank' : undefined}
            rel={primaryAction.external ? 'noopener noreferrer' : undefined}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium text-emerald-700 ring-1 ring-emerald-700/25 transition-colors hover:bg-emerald-50 dark:text-emerald-400 dark:ring-emerald-400/30 dark:hover:bg-emerald-500/10 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
          >
            {primaryAction.icon}
            <span>{primaryAction.label}</span>
          </a>
        )}

        {onSave && !isSaved && (
          <button
            type="button"
            onClick={() => onSave(record)}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-700 ring-1 ring-slate-200 transition-colors hover:bg-slate-50 dark:text-slate-200 dark:ring-white/10 dark:hover:bg-white/[0.06] cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
          >
            <Bookmark className="h-4 w-4" aria-hidden="true" />
            <span>{dict.result.saveToHistory}</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => setShowQr((prev) => !prev)}
          aria-label={showQr ? dict.result.hideQr : dict.result.showQr}
          title={showQr ? dict.result.hideQr : dict.result.showQr}
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-600 ring-1 ring-slate-200 transition-colors hover:bg-slate-50 hover:text-slate-900 dark:text-slate-300 dark:ring-white/10 dark:hover:bg-white/[0.06] cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
        >
          <QrCode className="h-4 w-4" aria-hidden="true" />
        </button>

        {onDelete && (
          <button
            type="button"
            onClick={() => onDelete(record.id)}
            aria-label={dict.result.deleteItem}
            title={dict.result.deleteItem}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-rose-600 transition-colors hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10 cursor-pointer shrink-0 sm:ml-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}
