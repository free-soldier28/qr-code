import { useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  History,
  Search,
  Share2,
  Trash2,
  X,
} from 'lucide-react';
import { formatScanTimestamp, type TranslationDict } from '../i18n/translations';
import type { Locale, QrContentType, ScanRecord } from '../types';
import { copyTextToClipboard, shareQrContent } from '../utils/actions';
import { TypeIcon } from './TypeIcon';

interface HistoryPanelProps {
  records: ScanRecord[];
  locale: Locale;
  dict: TranslationDict;
  selectedId?: string | null;
  onSelect: (record: ScanRecord) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
  onNotify: (text: string, tone?: 'neutral' | 'success' | 'error') => void;
}

type FilterOption = 'all' | 'url' | 'wifi' | 'vcard' | 'text';

export function HistoryPanel({
  records,
  locale,
  dict,
  selectedId,
  onSelect,
  onDelete,
  onClearAll,
  onNotify,
}: HistoryPanelProps) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<FilterOption>('all');
  const [confirmClear, setConfirmClear] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  const filteredRecords = useMemo(() => {
    const q = query.trim().toLowerCase();
    return records.filter((item) => {
      const matchesFilter =
        filter === 'all' ||
        (filter === 'text'
          ? item.type === 'text' || item.type === 'email' || item.type === 'phone' || item.type === 'sms'
          : item.type === filter);
      if (!matchesFilter) return false;
      if (!q) return true;
      return (
        item.content.toLowerCase().includes(q) ||
        item.label.toLowerCase().includes(q) ||
        dict.types[item.type].toLowerCase().includes(q)
      );
    });
  }, [dict.types, filter, query, records]);

  const filterButtons: { id: FilterOption; label: string }[] = [
    { id: 'all', label: dict.history.filterAll },
    { id: 'url', label: dict.types.url },
    { id: 'wifi', label: dict.types.wifi },
    { id: 'vcard', label: dict.types.vcard },
    { id: 'text', label: dict.types.text },
  ];

  const handleRowCopy = async (event: React.MouseEvent, record: ScanRecord) => {
    event.stopPropagation();
    const ok = await copyTextToClipboard(record.content);
    if (ok) {
      setCopiedId(record.id);
      onNotify(dict.result.copied, 'success');
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopiedId(null), 1800);
    } else {
      onNotify(dict.result.copyFailed, 'error');
    }
  };

  const handleRowShare = async (event: React.MouseEvent, record: ScanRecord) => {
    event.stopPropagation();
    const outcome = await shareQrContent(record.content, dict.appName);
    if (outcome === 'fallback_copied') {
      onNotify(dict.result.shareFallbackCopied, 'success');
    } else if (outcome === 'failed') {
      onNotify(dict.result.shareFailed, 'error');
    }
  };

  const handleRowDelete = (event: React.MouseEvent, id: string) => {
    event.stopPropagation();
    onDelete(id);
  };

  const handleExport = () => {
    if (records.length === 0) return;
    const lines = records.map((rec) => {
      const dateIso = new Date(rec.timestamp).toISOString();
      return `[${dateIso}] (${dict.types[rec.type as QrContentType]})\n${rec.content}\n`;
    });
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `qr-history-${new Date().toISOString().slice(0, 10)}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <section
      aria-label={dict.history.title}
      className="flex flex-col rounded-2xl bg-white dark:bg-[#14171C] ring-1 ring-slate-200/80 dark:ring-white/10"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 dark:border-white/[0.06]">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100 truncate">
            {dict.history.title}
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {dict.history.itemsCount(records.length)}
          </p>
        </div>

        {records.length > 0 && (
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={handleExport}
              aria-label={dict.history.exportTxt}
              title={dict.history.exportTxt}
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.08] dark:hover:text-slate-100 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setConfirmClear((prev) => !prev)}
              aria-label={dict.history.clearAll}
              title={dict.history.clearAll}
              className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl px-2.5 text-xs font-medium text-rose-600 transition-colors hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{dict.history.clearAll}</span>
            </button>
          </div>
        )}
      </div>

      {/* Inline confirmation banner (replaces window.confirm) */}
      {confirmClear && (
        <div className="border-b border-rose-200 bg-rose-50/70 px-5 py-3.5 dark:border-rose-500/20 dark:bg-rose-500/10">
          <p className="text-sm font-medium text-rose-950 dark:text-rose-100">
            {dict.history.clearConfirmTitle}
          </p>
          <p className="mt-0.5 text-xs text-rose-800/80 dark:text-rose-200/80">
            {dict.history.clearConfirmHint}
          </p>
          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onClearAll();
                setConfirmClear(false);
              }}
              className="inline-flex min-h-[38px] items-center justify-center rounded-lg bg-rose-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-rose-700 cursor-pointer whitespace-nowrap"
            >
              {dict.history.confirmDelete}
            </button>
            <button
              type="button"
              onClick={() => setConfirmClear(false)}
              className="inline-flex min-h-[38px] items-center justify-center rounded-lg bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 ring-1 ring-slate-200 transition-colors hover:bg-slate-50 dark:bg-[#14171C] dark:text-slate-200 dark:ring-white/15 cursor-pointer whitespace-nowrap"
            >
              {dict.history.cancel}
            </button>
          </div>
        </div>
      )}

      {/* Search & filter bar */}
      {records.length > 0 && (
        <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-3.5 dark:border-white/[0.06]">
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={dict.history.searchPlaceholder}
              className="min-h-[42px] w-full rounded-xl bg-slate-50 pr-9 pl-10 text-sm text-slate-900 placeholder:text-slate-400 ring-1 ring-slate-200/80 transition-colors focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:bg-black/25 dark:text-slate-100 dark:placeholder:text-slate-500 dark:ring-white/10 dark:focus:bg-black/40"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label={dict.history.clearFilters}
                className="absolute top-1/2 right-1.5 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <div
            role="tablist"
            aria-label={dict.history.title}
            className="flex items-center gap-1 overflow-x-auto pb-0.5"
          >
            {filterButtons.map((btn) => {
              const active = filter === btn.id;
              return (
                <button
                  key={btn.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(btn.id)}
                  className={`min-h-[34px] rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                    active
                      ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.06] dark:hover:text-slate-100'
                  }`}
                >
                  {btn.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* List body */}
      {records.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
          <div className="mb-3.5 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-white/[0.06] dark:text-slate-500">
            <History className="h-5 w-5" aria-hidden="true" />
          </div>
          <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
            {dict.history.emptyTitle}
          </p>
          <p className="mt-1 max-w-xs text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            {dict.history.emptyHint}
          </p>
        </div>
      ) : filteredRecords.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
          <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
            {dict.history.noMatchesTitle}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {dict.history.noMatchesHint}
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setFilter('all');
            }}
            className="mt-4 inline-flex min-h-[38px] items-center justify-center rounded-lg bg-slate-100 px-3.5 py-1.5 text-xs font-medium text-slate-900 hover:bg-slate-200 dark:bg-white/[0.08] dark:text-slate-100 dark:hover:bg-white/[0.14] cursor-pointer whitespace-nowrap"
          >
            {dict.history.clearFilters}
          </button>
        </div>
      ) : (
        <ul className="divide-y divide-slate-100 dark:divide-white/[0.06] max-h-[580px] overflow-y-auto">
          {filteredRecords.map((item) => {
            const isSelected = selectedId === item.id;
            const isCopied = copiedId === item.id;
            return (
              <li key={item.id}>
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => onSelect(item)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelect(item);
                    }
                  }}
                  className={`flex min-h-[68px] items-center gap-3 px-5 py-3.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-500 ${
                    isSelected
                      ? 'bg-emerald-50/70 dark:bg-emerald-500/10'
                      : 'hover:bg-slate-50 dark:hover:bg-white/[0.03]'
                  }`}
                >
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                      isSelected
                        ? 'bg-emerald-700 text-white dark:bg-emerald-500 dark:text-emerald-950'
                        : 'bg-slate-100 text-slate-600 dark:bg-white/[0.06] dark:text-slate-300'
                    }`}
                  >
                    <TypeIcon type={item.type} className="h-4 w-4" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                      {item.label}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-slate-500 dark:text-slate-400">
                      <span>{dict.types[item.type]}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {formatScanTimestamp(item.timestamp, locale, dict)}
                      </span>
                    </p>
                  </div>

                  <div className="flex items-center gap-0.5 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => void handleRowCopy(e, item)}
                      aria-label={dict.result.copy}
                      title={dict.result.copy}
                      className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.1] dark:hover:text-slate-100 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                    >
                      {isCopied ? (
                        <Check className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                      ) : (
                        <Copy className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={(e) => void handleRowShare(e, item)}
                      aria-label={dict.result.share}
                      title={dict.result.share}
                      className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.1] dark:hover:text-slate-100 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                    >
                      <Share2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => handleRowDelete(e, item.id)}
                      aria-label={dict.result.deleteItem}
                      title={dict.result.deleteItem}
                      className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:text-slate-500 dark:hover:bg-rose-500/15 dark:hover:text-rose-400 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
