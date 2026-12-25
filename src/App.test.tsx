import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import App from './App';
import { translations } from './i18n/translations';

describe('App integration', () => {
  beforeEach(() => {
    Object.defineProperty(navigator, 'languages', {
      configurable: true,
      value: ['de-DE'],
    });
    Object.defineProperty(navigator, 'language', {
      configurable: true,
      value: 'de-DE',
    });
    Object.defineProperty(navigator, 'onLine', {
      configurable: true,
      value: true,
    });
    document.documentElement.classList.remove('dark');
  });

  it('falls back to English when system language is unsupported', () => {
    render(<App />);
    expect(
      screen.getByRole('heading', { name: translations.en.scanner.title }),
    ).toBeInTheDocument();
  });

  it('switches language in settings and persists preference', async () => {
    const user = userEvent.setup();
    render(<App />);

    const settingsButtons = screen.getAllByRole('button', { name: translations.en.nav.settings });
    await user.click(settingsButtons[0]);

    await user.click(screen.getByRole('button', { name: 'Русский' }));
    expect(
      screen.getByRole('heading', { name: translations.ru.settings.title }),
    ).toBeInTheDocument();
    expect(document.documentElement.lang).toBe('ru');

    const stored = JSON.parse(localStorage.getItem('qrlens.settings') || '{}');
    expect(stored.localePreference).toBe('ru');
  });

  it('toggles dark theme class on document element', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(document.documentElement.classList.contains('dark')).toBe(false);
    await user.click(screen.getByRole('button', { name: translations.en.theme.toggle }));
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });

  it('displays offline banner when device is offline', () => {
    Object.defineProperty(navigator, 'onLine', {
      configurable: true,
      value: false,
    });
    render(<App />);
    expect(screen.getByText(translations.en.pwa.offlineNotice)).toBeInTheDocument();
  });
});
