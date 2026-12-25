export type Locale = 'ru' | 'en' | 'zh';

export type LocalePreference = 'system' | Locale;

export type ThemeMode = 'light' | 'dark' | 'system';

export type TabView = 'scanner' | 'history' | 'settings';

export type QrContentType = 'url' | 'wifi' | 'email' | 'phone' | 'sms' | 'vcard' | 'text';

export type ScanSource = 'camera' | 'image';

export interface ParsedWifi {
  ssid: string;
  password: string;
  encryption: string;
  hidden: boolean;
}

export interface ParsedEmail {
  to: string;
  subject: string;
  body: string;
}

export interface ParsedVCard {
  name: string;
  phone: string;
  email: string;
  organization: string;
  url: string;
}

export interface ParsedSms {
  number: string;
  body: string;
}

export interface ParsedQrData {
  type: QrContentType;
  raw: string;
  label: string;
  href?: string;
  host?: string;
  wifi?: ParsedWifi;
  email?: ParsedEmail;
  phone?: string;
  sms?: ParsedSms;
  vcard?: ParsedVCard;
}

export interface ScanRecord {
  id: string;
  content: string;
  type: QrContentType;
  source: ScanSource;
  timestamp: number;
  label: string;
}

export interface AppSettings {
  localePreference: LocalePreference;
  theme: ThemeMode;
  autoSave: boolean;
  sound: boolean;
  vibrate: boolean;
}

export type ToastTone = 'neutral' | 'success' | 'error';

export interface ToastMessage {
  id: number;
  text: string;
  tone: ToastTone;
}
