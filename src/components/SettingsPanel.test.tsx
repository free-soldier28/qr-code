import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { translations } from '../i18n/translations';
import type { AppSettings } from '../types';
import { SettingsPanel } from './SettingsPanel';

const defaultSettings: AppSettings = {
  localePreference: 'system',
  theme: 'system',
  autoSave: true,
  sound: true,
  vibrate: true,
};

describe('SettingsPanel', () => {
  const dict = translations.en;

  it('updates language and theme preferences', async () => {
    const user = userEvent.setup();
    const onUpdate = vi.fn();

    render(
      <SettingsPanel
        settings={defaultSettings}
        systemLocale="en"
        historyCount={2}
        dict={dict}
        onUpdate={onUpdate}
        onClearHistory={vi.fn()}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Русский' }));
    expect(onUpdate).toHaveBeenCalledWith({ localePreference: 'ru' });

    await user.click(screen.getByRole('button', { name: '简体中文' }));
    expect(onUpdate).toHaveBeenCalledWith({ localePreference: 'zh' });

    await user.click(screen.getByRole('button', { name: dict.theme.dark }));
    expect(onUpdate).toHaveBeenCalledWith({ theme: 'dark' });
  });

  it('toggles auto-save and sound switches', async () => {
    const user = userEvent.setup();
    const onUpdate = vi.fn();

    render(
      <SettingsPanel
        settings={defaultSettings}
        systemLocale="en"
        historyCount={0}
        dict={dict}
        onUpdate={onUpdate}
        onClearHistory={vi.fn()}
      />,
    );

    await user.click(screen.getByRole('switch', { name: dict.settings.autoSaveTitle }));
    expect(onUpdate).toHaveBeenCalledWith({ autoSave: false });

    await user.click(screen.getByRole('switch', { name: dict.settings.soundTitle }));
    expect(onUpdate).toHaveBeenCalledWith({ sound: false });
  });

  it('clears history after inline confirmation', async () => {
    const user = userEvent.setup();
    const onClearHistory = vi.fn();

    render(
      <SettingsPanel
        settings={defaultSettings}
        systemLocale="ru"
        historyCount={3}
        dict={dict}
        onUpdate={vi.fn()}
        onClearHistory={onClearHistory}
      />,
    );

    await user.click(screen.getByRole('button', { name: dict.settings.clearHistoryButton }));
    expect(onClearHistory).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: dict.history.confirmDelete }));
    expect(onClearHistory).toHaveBeenCalledTimes(1);
  });
});
