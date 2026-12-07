// NexUI — shared DOM helpers (framework-agnostic, SSR-safe).
export const isBrowser = typeof window !== 'undefined' && typeof document !== 'undefined';

/** Resolve an element from an Element, a selector string or null. */
export function resolveEl(target, root) {
  if (!isBrowser || !target) return null;
  if (typeof target === 'string') return (root || document).querySelector(target);
  return target instanceof Element ? target : null;
}

/** Fire a cancelable CustomEvent ("nx:open", "nx:close"...). Returns false if prevented. */
export function emit(el, name, detail) {
  const ev = new CustomEvent(`nx:${name}`, { bubbles: true, cancelable: true, detail });
  return el.dispatchEvent(ev);
}

/** Find the element referenced by data-nx-target / href / aria-controls. */
export function targetOf(trigger) {
  const sel = trigger.getAttribute('data-nx-target')
    || (trigger.getAttribute('href') || '').replace(/^[^#]*(?=#)/, '')
    || (trigger.getAttribute('aria-controls') ? `#${trigger.getAttribute('aria-controls')}` : '');
  if (!sel || sel === '#') return null;
  try { return document.querySelector(sel); } catch { return null; }
}

const FOCUSABLE = 'a[href], area[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"]), [contenteditable="true"]';
export function focusables(container) {
  return [...container.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null || el === document.activeElement);
}

let uidCounter = 0;
export function uid(prefix = 'nx') {
  uidCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${uidCounter}`;
}
