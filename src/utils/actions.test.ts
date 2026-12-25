import { describe, expect, it, vi } from 'vitest';
import { copyTextToClipboard, shareQrContent } from './actions';

describe('copyTextToClipboard', () => {
  it('returns false for empty strings', async () => {
    expect(await copyTextToClipboard('')).toBe(false);
  });

  it('uses navigator.clipboard.writeText when available', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });

    const ok = await copyTextToClipboard('https://example.com');
    expect(ok).toBe(true);
    expect(writeText).toHaveBeenCalledWith('https://example.com');
  });

  it('falls back to execCommand when clipboard API rejects', async () => {
    const writeText = vi.fn().mockRejectedValue(new Error('Permission denied'));
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });
    const execCommand = vi.fn().mockReturnValue(true);
    Object.defineProperty(document, 'execCommand', {
      configurable: true,
      value: execCommand,
    });

    const ok = await copyTextToClipboard('fallback-text');
    expect(ok).toBe(true);
    expect(execCommand).toHaveBeenCalledWith('copy');
  });
});

describe('shareQrContent', () => {
  it('shares URL payloads using navigator.share', async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'share', {
      configurable: true,
      value: share,
    });
    Object.defineProperty(navigator, 'canShare', {
      configurable: true,
      value: undefined,
    });

    const outcome = await shareQrContent('https://example.com/item', 'QR Lens');
    expect(outcome).toBe('shared');
    expect(share).toHaveBeenCalledWith({
      title: 'QR Lens',
      url: 'https://example.com/item',
    });
  });

  it('returns cancelled when the user dismisses the share dialog', async () => {
    const abortError = new DOMException('Cancelled', 'AbortError');
    Object.defineProperty(navigator, 'share', {
      configurable: true,
      value: vi.fn().mockRejectedValue(abortError),
    });

    const outcome = await shareQrContent('plain text', 'QR Lens');
    expect(outcome).toBe('cancelled');
  });

  it('copies content as fallback when Web Share API is unavailable', async () => {
    Object.defineProperty(navigator, 'share', {
      configurable: true,
      value: undefined,
    });
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });

    const outcome = await shareQrContent('hello world', 'QR Lens');
    expect(outcome).toBe('fallback_copied');
    expect(writeText).toHaveBeenCalledWith('hello world');
  });
});
