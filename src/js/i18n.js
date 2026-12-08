// NexUI — tiny i18n layer: UI strings, RTL handling and Intl formatting helpers.
import { LOCALES } from './locales.js';
import { isBrowser } from './core.js';

const RTL_LANGS = ['ar', 'fa', 'he', 'ur', 'ps', 'ku', 'yi', 'dv', 'ug'];
const i18nState = { locale: 'en', messages: { ...LOCALES } };

function matchLocale(tag) {
  if (!tag) return 'en';
  if (i18nState.messages[tag]) return tag;
  const lower = tag.toLowerCase();
  const exact = Object.keys(i18nState.messages).find((k) => k.toLowerCase() === lower);
  if (exact) return exact;
  const base = lower.split(/[-_]/)[0];
  return Object.keys(i18nState.messages).find((k) => k.toLowerCase() === base) || 'en';
}

/** Register or extend a locale: addLocale('pl', { close: 'Zamknij', ... }) */
export function addLocale(tag, messages) {
  i18nState.messages[tag] = { ...(i18nState.messages[tag] || i18nState.messages.en), ...messages };
}

/** Translate a key; supports {placeholders}. Falls back to English, then to the key. */
export function t(key, params) {
  const dict = i18nState.messages[i18nState.locale] || {};
  let str = dict[key] ?? i18nState.messages.en[key] ?? key;
  if (params) str = str.replace(/\{(\w+)\}/g, (_, p) => (params[p] ?? `{${p}}`));
  return str;
}

export const isRtl = (tag = i18nState.locale) => (i18nState.messages[tag]?.dir === 'rtl') || RTL_LANGS.includes(String(tag).split(/[-_]/)[0]);
export const getLocale = () => i18nState.locale;
export const getLocales = () => Object.keys(i18nState.messages);

/**
 * Switch language. Updates <html lang> and dir (unless applyToDocument=false)
 * and fires "nx:localechange" on document.
 */
export function setLocale(tag, { applyToDocument = true } = {}) {
  i18nState.locale = matchLocale(tag);
  if (isBrowser && applyToDocument) {
    document.documentElement.lang = i18nState.locale;
    document.documentElement.dir = isRtl() ? 'rtl' : 'ltr';
    // Re-translate any element marked with data-nx-i18n="key"
    document.querySelectorAll('[data-nx-i18n]').forEach((el) => { el.textContent = t(el.getAttribute('data-nx-i18n')); });
    document.querySelectorAll('select[data-nx-locale-select]').forEach((sel) => { if ([...sel.options].some((o) => o.value === i18nState.locale)) sel.value = i18nState.locale; });
    document.querySelectorAll('[data-nx-i18n-label]').forEach((el) => { el.setAttribute('aria-label', t(el.getAttribute('data-nx-i18n-label'))); });
    document.dispatchEvent(new CustomEvent('nx:localechange', { detail: { locale: i18nState.locale, dir: isRtl() ? 'rtl' : 'ltr' } }));
  }
  return i18nState.locale;
}

/** Detect from <html lang>, then navigator.languages. */
export function detectLocale() {
  if (!isBrowser) return 'en';
  const candidates = [document.documentElement.lang, ...(navigator.languages || [navigator.language])].filter(Boolean);
  for (const c of candidates) { const m = matchLocale(c); if (m !== 'en' || /^en/i.test(c)) return m; }
  return 'en';
}

export const formatNumber = (n, opts) => new Intl.NumberFormat(i18nState.locale, opts).format(n);
export const formatCurrency = (n, currency = 'USD', opts) => new Intl.NumberFormat(i18nState.locale, { style: 'currency', currency, ...opts }).format(n);
export const formatDate = (d, opts = { dateStyle: 'medium' }) => new Intl.DateTimeFormat(i18nState.locale, opts).format(d instanceof Date ? d : new Date(d));
export const formatRelative = (value, unit = 'day') => new Intl.RelativeTimeFormat(i18nState.locale, { numeric: 'auto' }).format(value, unit);
