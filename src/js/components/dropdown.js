// NexUI — dropdown menu with keyboard navigation.
import { emit } from '../core.js';

function dropdownItems(dd) {
  return [...dd.querySelectorAll('.nx-dropdown-item:not([disabled]):not(.is-disabled)')];
}

export const Dropdown = {
  open(dd) {
    if (!dd || dd.classList.contains('is-open') || !emit(dd, 'open')) return;
    Dropdown.closeAll(dd);
    dd.classList.add('is-open');
    dd.querySelector('[data-nx-toggle="dropdown"]')?.setAttribute('aria-expanded', 'true');
  },
  close(dd, { focusTrigger = false } = {}) {
    if (!dd || !dd.classList.contains('is-open') || !emit(dd, 'close')) return;
    dd.classList.remove('is-open');
    const trigger = dd.querySelector('[data-nx-toggle="dropdown"]');
    trigger?.setAttribute('aria-expanded', 'false');
    if (focusTrigger) trigger?.focus();
  },
  toggle(dd) { dd?.classList.contains('is-open') ? Dropdown.close(dd) : Dropdown.open(dd); },
  closeAll(except) {
    document.querySelectorAll('.nx-dropdown.is-open').forEach((d) => { if (d !== except && !d.contains(except)) Dropdown.close(d); });
  },
  /** Internal: keyboard support, wired by the global delegator. */
  handleKey(e) {
    const dd = e.target.closest('.nx-dropdown');
    if (!dd) return;
    const items = dropdownItems(dd);
    const idx = items.indexOf(document.activeElement);
    if (e.key === 'Escape') { Dropdown.close(dd, { focusTrigger: true }); return; }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!dd.classList.contains('is-open')) Dropdown.open(dd);
      const next = e.key === 'ArrowDown' ? (idx + 1) % items.length : (idx - 1 + items.length) % items.length;
      items[idx === -1 && e.key === 'ArrowUp' ? items.length - 1 : next]?.focus();
    } else if (e.key === 'Home' && idx > -1) { e.preventDefault(); items[0]?.focus(); }
    else if (e.key === 'End' && idx > -1) { e.preventDefault(); items[items.length - 1]?.focus(); }
  },
};
