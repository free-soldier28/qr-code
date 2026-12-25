import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { translations } from '../i18n/translations';
import type { ScanRecord } from '../types';
import { HistoryPanel } from './HistoryPanel';

const sampleRecords: ScanRecord[] = [
  {
    id: 'rec-1',
    content: 'https://example.org/docs',
    type: 'url',
    source: 'camera',
    timestamp: Date.now(),
    label: 'example.org/docs',
  },
  {
    id: 'rec-2',
    content: 'WIFI:T:WPA;S:HomeNet;P:secret123;;',
    type: 'wifi',
    source: 'image',
    timestamp: Date.now() - 60_000,
    label: 'HomeNet',
  },
];

describe('HistoryPanel', () => {
  const dict = translations.en;

  it('renders empty state when there are no scan records', () => {
    render(
      <HistoryPanel
        records={[]}
        locale="en"
        dict={dict}
        onSelect={vi.fn()}
        onDelete={vi.fn()}
        onClearAll={vi.fn()}
        onNotify={vi.fn()}
      />,
    );

    expect(screen.getByText(dict.history.emptyTitle)).toBeInTheDocument();
  });

  it('filters records by search query and type tab', async () => {
    const user = userEvent.setup();
    render(
      <HistoryPanel
        records={sampleRecords}
        locale="en"
        dict={dict}
        onSelect={vi.fn()}
        onDelete={vi.fn()}
        onClearAll={vi.fn()}
        onNotify={vi.fn()}
      />,
    );

    expect(screen.getByText('example.org/docs')).toBeInTheDocument();
    expect(screen.getByText('HomeNet')).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: dict.types.wifi }));
    expect(screen.queryByText('example.org/docs')).not.toBeInTheDocument();
    expect(screen.getByText('HomeNet')).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: dict.history.filterAll }));
    await user.type(screen.getByPlaceholderText(dict.history.searchPlaceholder), 'example.org');
    expect(screen.getByText('example.org/docs')).toBeInTheDocument();
    expect(screen.queryByText('HomeNet')).not.toBeInTheDocument();
  });

  it('copies an item with one click and triggers delete callback', async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });
    const onDelete = vi.fn();
    const onNotify = vi.fn();

    render(
      <HistoryPanel
        records={[sampleRecords[0]]}
        locale="en"
        dict={dict}
        onSelect={vi.fn()}
        onDelete={onDelete}
        onClearAll={vi.fn()}
        onNotify={onNotify}
      />,
    );

    await user.click(screen.getByRole('button', { name: dict.result.copy }));
    expect(writeText).toHaveBeenCalledWith('https://example.org/docs');
    expect(onNotify).toHaveBeenCalledWith(dict.result.copied, 'success');

    await user.click(screen.getByRole('button', { name: dict.result.deleteItem }));
    expect(onDelete).toHaveBeenCalledWith('rec-1');
  });

  it('requires inline confirmation before clearing all history', async () => {
    const user = userEvent.setup();
    const onClearAll = vi.fn();

    render(
      <HistoryPanel
        records={sampleRecords}
        locale="en"
        dict={dict}
        onSelect={vi.fn()}
        onDelete={vi.fn()}
        onClearAll={onClearAll}
        onNotify={vi.fn()}
      />,
    );

    await user.click(screen.getByRole('button', { name: dict.history.clearAll }));
    expect(screen.getByText(dict.history.clearConfirmTitle)).toBeInTheDocument();
    expect(onClearAll).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: dict.history.cancel }));
    expect(screen.queryByText(dict.history.clearConfirmTitle)).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: dict.history.clearAll }));
    await user.click(screen.getByRole('button', { name: dict.history.confirmDelete }));
    expect(onClearAll).toHaveBeenCalledTimes(1);
  });
});
