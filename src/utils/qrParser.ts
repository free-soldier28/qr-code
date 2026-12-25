import type { ParsedEmail, ParsedQrData, ParsedSms, ParsedVCard, ParsedWifi } from '../types';

function unescapeWifiValue(value: string): string {
  return value.replace(/\\([\\;,:])/g, '$1');
}

function parseWifi(raw: string): ParsedWifi | null {
  if (!/^WIFI:/i.test(raw)) return null;
  const body = raw.slice(5);
  const fields: Record<string, string> = {};
  let currentKey = '';
  let buffer = '';
  let escaped = false;

  const commit = () => {
    if (currentKey) {
      fields[currentKey.toUpperCase()] = unescapeWifiValue(buffer);
    }
    currentKey = '';
    buffer = '';
  };

  for (let i = 0; i < body.length; i++) {
    const ch = body[i];
    if (escaped) {
      buffer += ch;
      escaped = false;
      continue;
    }
    if (ch === '\\') {
      buffer += ch;
      escaped = true;
      continue;
    }
    if (!currentKey && ch === ':') {
      currentKey = buffer;
      buffer = '';
      continue;
    }
    if (ch === ';') {
      commit();
      continue;
    }
    buffer += ch;
  }
  commit();

  if (!fields.S && !fields.P) return null;
  return {
    ssid: fields.S || '',
    password: fields.P || '',
    encryption: (fields.T || 'nopass').toUpperCase(),
    hidden: fields.H?.toLowerCase() === 'true',
  };
}

function parseEmail(raw: string): ParsedEmail | null {
  if (/^MATMSG:/i.test(raw)) {
    const toMatch = raw.match(/TO:([^;]*);/i);
    const subMatch = raw.match(/SUB:([^;]*);/i);
    const bodyMatch = raw.match(/BODY:([^;]*);/i);
    const to = toMatch ? unescapeWifiValue(toMatch[1].trim()) : '';
    if (!to) return null;
    return {
      to,
      subject: subMatch ? unescapeWifiValue(subMatch[1].trim()) : '',
      body: bodyMatch ? unescapeWifiValue(bodyMatch[1].trim()) : '',
    };
  }

  if (/^mailto:/i.test(raw)) {
    try {
      const parsed = new URL(raw);
      return {
        to: decodeURIComponent(parsed.pathname || ''),
        subject: parsed.searchParams.get('subject') || '',
        body: parsed.searchParams.get('body') || '',
      };
    } catch {
      return { to: raw.slice(7), subject: '', body: '' };
    }
  }
  return null;
}

function parseSms(raw: string): ParsedSms | null {
  if (/^SMSTO:/i.test(raw)) {
    const rest = raw.slice(6);
    const colonIdx = rest.indexOf(':');
    if (colonIdx === -1) {
      return { number: rest.trim(), body: '' };
    }
    return {
      number: rest.slice(0, colonIdx).trim(),
      body: rest.slice(colonIdx + 1).trim(),
    };
  }

  if (/^sms:/i.test(raw)) {
    try {
      const parsed = new URL(raw);
      return {
        number: decodeURIComponent(parsed.pathname || ''),
        body: parsed.searchParams.get('body') || '',
      };
    } catch {
      return { number: raw.slice(4), body: '' };
    }
  }
  return null;
}

function parseVCard(raw: string): ParsedVCard | null {
  if (!/^BEGIN:VCARD/i.test(raw)) return null;
  const lines = raw.split(/\r?\n/);
  let name = '';
  let phone = '';
  let email = '';
  let organization = '';
  let url = '';

  for (const line of lines) {
    const colonIdx = line.indexOf(':');
    if (colonIdx === -1) continue;
    const key = line.slice(0, colonIdx).split(';')[0].toUpperCase();
    const val = line.slice(colonIdx + 1).trim();
    if (!val) continue;
    if (key === 'FN' && !name) name = val;
    if (key === 'N' && !name) {
      name = val
        .split(';')
        .filter(Boolean)
        .reverse()
        .join(' ')
        .trim();
    }
    if (key === 'TEL' && !phone) phone = val;
    if (key === 'EMAIL' && !email) email = val;
    if (key === 'ORG' && !organization) organization = val.split(';')[0].trim();
    if (key === 'URL' && !url) url = val;
  }

  return { name, phone, email, organization, url };
}

function getSafeHttpUrl(raw: string): URL | null {
  try {
    const candidate = /^https?:\/\//i.test(raw) ? raw : null;
    if (!candidate) return null;
    const parsed = new URL(candidate);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed;
    }
  } catch {
    return null;
  }
  return null;
}

export function isSafeActionHref(href?: string): boolean {
  if (!href) return false;
  return /^(https?:|mailto:|tel:|sms:)/i.test(href);
}

export function parseQrContent(rawInput: string): ParsedQrData {
  const raw = rawInput.trim();

  const urlObj = getSafeHttpUrl(raw);
  if (urlObj) {
    return {
      type: 'url',
      raw,
      label: urlObj.hostname + (urlObj.pathname !== '/' ? urlObj.pathname : ''),
      host: urlObj.hostname,
      href: urlObj.toString(),
    };
  }

  const wifi = parseWifi(raw);
  if (wifi) {
    return {
      type: 'wifi',
      raw,
      label: wifi.ssid || raw,
      wifi,
    };
  }

  const vcard = parseVCard(raw);
  if (vcard) {
    return {
      type: 'vcard',
      raw,
      label: vcard.name || vcard.organization || vcard.email || vcard.phone || raw,
      vcard,
    };
  }

  const email = parseEmail(raw);
  if (email && email.to) {
    const params = new URLSearchParams();
    if (email.subject) params.set('subject', email.subject);
    if (email.body) params.set('body', email.body);
    const query = params.toString();
    return {
      type: 'email',
      raw,
      label: email.to,
      email,
      href: `mailto:${encodeURIComponent(email.to)}${query ? `?${query}` : ''}`,
    };
  }

  if (/^tel:/i.test(raw)) {
    const phone = raw.slice(4).trim();
    const cleaned = phone.replace(/[^\d+*#]/g, '');
    return {
      type: 'phone',
      raw,
      label: phone,
      phone,
      href: cleaned ? `tel:${cleaned}` : undefined,
    };
  }

  const sms = parseSms(raw);
  if (sms && sms.number) {
    const cleaned = sms.number.replace(/[^\d+*#]/g, '');
    const href = cleaned
      ? `sms:${cleaned}${sms.body ? `?body=${encodeURIComponent(sms.body)}` : ''}`
      : undefined;
    return {
      type: 'sms',
      raw,
      label: sms.number,
      sms,
      href,
    };
  }

  return {
    type: 'text',
    raw,
    label: raw.length > 96 ? `${raw.slice(0, 96)}…` : raw,
  };
}
