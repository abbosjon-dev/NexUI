// NexUI — collapse (navbar menus, show/hide panels).
import { resolveEl, emit } from '../core.js';

export const Collapse = {
  toggle(target, force) {
    const el = resolveEl(target);
    if (!el) return;
    const open = force ?? !el.classList.contains('is-open');
    if (!emit(el, open ? 'open' : 'close')) return;
    el.classList.toggle('is-open', open);
    const id = el.id && CSS.escape(el.id);
    if (id) document.querySelectorAll(`[data-nx-target="#${id}"], [aria-controls="${el.id}"]`).forEach((t) => t.setAttribute('aria-expanded', String(open)));
  },
  open(target) { Collapse.toggle(target, true); },
  close(target) { Collapse.toggle(target, false); },
};
