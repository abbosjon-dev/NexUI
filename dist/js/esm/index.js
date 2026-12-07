// NexUI — JavaScript entry. Import only what you need:
//   import { Modal, toast } from 'nexui/js';
// or load dist/js/nexui.js with a <script> tag (exposes window.NexUI and auto-inits).
import { isBrowser, targetOf } from './core.js';
import { Collapse } from './components/collapse.js';
import { Modal, Drawer } from './components/modal.js';
import { Dropdown } from './components/dropdown.js';
import { Tabs } from './components/tabs.js';
import { toast } from './components/toast.js';
import { setTheme, getTheme, getResolvedTheme, toggleTheme, restoreTheme } from './theme.js';
import { t, setLocale, getLocale, getLocales, addLocale, detectLocale, isRtl, formatNumber, formatCurrency, formatDate, formatRelative } from './i18n.js';

export { Collapse, Modal, Drawer, Dropdown, Tabs, toast };
export { setTheme, getTheme, getResolvedTheme, toggleTheme, restoreTheme };
export { t, setLocale, getLocale, getLocales, addLocale, detectLocale, isRtl, formatNumber, formatCurrency, formatDate, formatRelative };

let initialized = false;

function onDocClick(e) {
  const trigger = e.target.closest('[data-nx-toggle], [data-nx-dismiss], [data-nx-theme-toggle], [data-nx-locale]');
  if (!trigger) {
    if (!e.target.closest('.nx-dropdown')) Dropdown.closeAll();
    return;
  }
  const kind = trigger.getAttribute('data-nx-toggle');
  const dismiss = trigger.getAttribute('data-nx-dismiss');
  if (kind) {
    if (trigger.tagName === 'A') e.preventDefault();
    if (kind === 'modal' || kind === 'drawer') Modal.toggle(targetOf(trigger));
    else if (kind === 'collapse') Collapse.toggle(targetOf(trigger));
    else if (kind === 'dropdown') Dropdown.toggle(trigger.closest('.nx-dropdown'));
    else if (kind === 'tab') Tabs.show(trigger);
  } else if (dismiss) {
    const box = trigger.closest(`.nx-${dismiss}`) || targetOf(trigger);
    if (dismiss === 'modal' || dismiss === 'drawer') Modal.close(box);
    else if (box) box.remove();
  } else if (trigger.hasAttribute('data-nx-theme-toggle')) {
    const value = trigger.getAttribute('data-nx-theme-toggle');
    value ? setTheme(value) : toggleTheme();
  } else if (trigger.hasAttribute('data-nx-locale')) {
    setLocale(trigger.getAttribute('data-nx-locale'));
  }
  // close dropdown after choosing an item
  if (e.target.closest('.nx-dropdown-item')) Dropdown.close(e.target.closest('.nx-dropdown'));
}

function onDocKeydown(e) {
  if (e.target.closest?.('.nx-dropdown')) Dropdown.handleKey(e);
  else if (e.target.closest?.('.nx-tab, [role="tab"]')) Tabs.handleKey(e);
}

function onDocChange(e) {
  if (e.target.matches?.('select[data-nx-locale-select]')) setLocale(e.target.value);
}

/**
 * Wire the declarative data-API once (event delegation → works with markup
 * rendered later by React, Vue, Angular, Svelte, HTMX, Livewire, Blazor...).
 */
export function init({ locale, theme } = {}) {
  if (!isBrowser) return;
  if (!initialized) {
    initialized = true;
    document.addEventListener('click', onDocClick);
    document.addEventListener('keydown', onDocKeydown);
    document.addEventListener('change', onDocChange);
  }
  if (theme) setTheme(theme, { persist: false }); else restoreTheme();
  setLocale(locale || detectLocale());
  Tabs.enhance();
}

/** Remove global listeners (useful for micro-frontends / tests). */
export function destroy() {
  if (!isBrowser || !initialized) return;
  document.removeEventListener('click', onDocClick);
  document.removeEventListener('keydown', onDocKeydown);
  document.removeEventListener('change', onDocChange);
  initialized = false;
}

export const NexUI = {
  init, destroy, Collapse, Modal, Drawer, Dropdown, Tabs, toast,
  setTheme, getTheme, getResolvedTheme, toggleTheme, restoreTheme,
  t, setLocale, getLocale, getLocales, addLocale, detectLocale, isRtl, formatNumber, formatCurrency, formatDate, formatRelative,
};
export default NexUI;
