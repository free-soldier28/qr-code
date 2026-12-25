import { describe, expect, it } from 'vitest';
import { isSafeActionHref, parseQrContent } from './qrParser';

describe('parseQrContent', () => {
  it('parses HTTPS URLs and extracts host label', () => {
    const result = parseQrContent('https://example.com/docs/intro?page=1');
    expect(result.type).toBe('url');
    expect(result.host).toBe('example.com');
    expect(result.label).toBe('example.com/docs/intro');
    expect(result.href).toBe('https://example.com/docs/intro?page=1');
  });

  it('rejects javascript: URLs and treats them as plain text', () => {
    const result = parseQrContent('javascript:alert(1)');
    expect(result.type).toBe('text');
    expect(result.href).toBeUndefined();
    expect(isSafeActionHref('javascript:alert(1)')).toBe(false);
  });

  it('parses Wi-Fi payloads with escaped characters and hidden flag', () => {
    const result = parseQrContent('WIFI:T:WPA;S:Cafe\\;Guest;P:p\\:a\\,ssword;H:true;;');
    expect(result.type).toBe('wifi');
    expect(result.label).toBe('Cafe;Guest');
    expect(result.wifi).toEqual({
      ssid: 'Cafe;Guest',
      password: 'p:a,ssword',
      encryption: 'WPA',
      hidden: true,
    });
  });

  it('parses open Wi-Fi networks without encryption field', () => {
    const result = parseQrContent('WIFI:S:Library;;');
    expect(result.type).toBe('wifi');
    expect(result.wifi).toEqual({
      ssid: 'Library',
      password: '',
      encryption: 'NOPASS',
      hidden: false,
    });
  });

  it('parses vCard contacts', () => {
    const vcard = [
      'BEGIN:VCARD',
      'VERSION:3.0',
      'FN:Elena Petrova',
      'ORG:Studio North;Design',
      'TEL:+7 999 123-45-67',
      'EMAIL:elena@example.org',
      'URL:https://example.org',
      'END:VCARD',
    ].join('\n');

    const result = parseQrContent(vcard);
    expect(result.type).toBe('vcard');
    expect(result.label).toBe('Elena Petrova');
    expect(result.vcard).toEqual({
      name: 'Elena Petrova',
      organization: 'Studio North',
      phone: '+7 999 123-45-67',
      email: 'elena@example.org',
      url: 'https://example.org',
    });
  });

  it('parses mailto: and MATMSG: emails', () => {
    const mailto = parseQrContent('mailto:hello@example.com?subject=Hi&body=Test');
    expect(mailto.type).toBe('email');
    expect(mailto.email).toEqual({
      to: 'hello@example.com',
      subject: 'Hi',
      body: 'Test',
    });
    expect(isSafeActionHref(mailto.href)).toBe(true);

    const matmsg = parseQrContent('MATMSG:TO:team@example.com;SUB:Report;BODY:Attached;;');
    expect(matmsg.type).toBe('email');
    expect(matmsg.email).toEqual({
      to: 'team@example.com',
      subject: 'Report',
      body: 'Attached',
    });
  });

  it('parses phone numbers and SMS payloads', () => {
    const phone = parseQrContent('tel:+1 (555) 234-5678');
    expect(phone.type).toBe('phone');
    expect(phone.href).toBe('tel:+15552345678');

    const sms = parseQrContent('SMSTO:+79001112233:Hello there');
    expect(sms.type).toBe('sms');
    expect(sms.sms).toEqual({
      number: '+79001112233',
      body: 'Hello there',
    });
    expect(sms.href).toBe('sms:+79001112233?body=Hello%20there');
  });

  it('truncates long plain text labels cleanly', () => {
    const longText = 'A'.repeat(140);
    const result = parseQrContent(longText);
    expect(result.type).toBe('text');
    expect(result.label.endsWith('…')).toBe(true);
    expect(result.label.length).toBe(97);
    expect(result.raw).toBe(longText);
  });
});
