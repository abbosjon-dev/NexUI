// NexUI — light / dark / auto theme switching with persistence.
import { isBrowser } from './core.js';

const THEME_KEY = 'nx-theme';
const THEMES = ['light', 'dark', 'auto'];

export function getTheme() {
  if (!isBrowser) return 'light';
  return document.documentElement.getAttribute('data-nx-theme') || 'light';
}

/** Resolved theme actually shown ("auto" -> "light" | "dark"). */
export function getResolvedTheme() {
  const th = getTheme();
  if (th !== 'auto') return th;
  return isBrowser && window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function setTheme(theme, { persist = true } = {}) {
  if (!isBrowser || !THEMES.includes(theme)) return;
  document.documentElement.setAttribute('data-nx-theme', theme);
  if (persist) { try { localStorage.setItem(THEME_KEY, theme); } catch { /* private mode */ } }
  document.querySelectorAll('[data-nx-theme-toggle]').forEach((b) => b.setAttribute('aria-pressed', String(getResolvedTheme() === 'dark')));
  document.dispatchEvent(new CustomEvent('nx:themechange', { detail: { theme, resolved: getResolvedTheme() } }));
}

export function toggleTheme() {
  setTheme(getResolvedTheme() === 'dark' ? 'light' : 'dark');
}

/** Restore the saved theme (call as early as possible to avoid a flash). */
export function restoreTheme(fallback = 'light') {
  if (!isBrowser) return;
  let saved = null;
  try { saved = localStorage.getItem(THEME_KEY); } catch { /* ignore */ }
  setTheme(saved || document.documentElement.getAttribute('data-nx-theme') || fallback, { persist: false });
}
