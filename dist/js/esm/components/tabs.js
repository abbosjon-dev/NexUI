// NexUI — accessible tabs (WAI-ARIA tabs pattern, arrow-key navigation, RTL aware).
import { emit, targetOf } from '../core.js';

function tabsOf(tab) {
  const list = tab.closest('.nx-tabs, [role="tablist"]');
  return list ? [...list.querySelectorAll('.nx-tab, [role="tab"]')] : [tab];
}

export const Tabs = {
  show(tab) {
    if (!tab || !emit(tab, 'tabshow')) return;
    for (const tb of tabsOf(tab)) {
      const active = tb === tab;
      tb.classList.toggle('is-active', active);
      tb.setAttribute('aria-selected', String(active));
      tb.setAttribute('tabindex', active ? '0' : '-1');
      const panel = targetOf(tb);
      if (panel) { panel.classList.toggle('is-active', active); panel.hidden = !active; }
    }
  },
  /** Add ARIA roles to static markup (idempotent). */
  enhance(root = document) {
    root.querySelectorAll('.nx-tabs').forEach((list) => {
      list.setAttribute('role', 'tablist');
      list.querySelectorAll('.nx-tab').forEach((tb) => {
        tb.setAttribute('role', 'tab');
        const active = tb.classList.contains('is-active');
        tb.setAttribute('aria-selected', String(active));
        tb.setAttribute('tabindex', active ? '0' : '-1');
        const panel = targetOf(tb);
        if (panel) {
          panel.setAttribute('role', 'tabpanel');
          if (!tb.id) tb.id = `${panel.id || 'nx'}-tab`;
          panel.setAttribute('aria-labelledby', tb.id);
          if (panel.id) tb.setAttribute('aria-controls', panel.id);
        }
      });
    });
  },
  handleKey(e) {
    const tab = e.target.closest('.nx-tab, [role="tab"]');
    if (!tab) return;
    const all = tabsOf(tab);
    const i = all.indexOf(tab);
    const rtl = getComputedStyle(tab).direction === 'rtl';
    const fwd = rtl ? 'ArrowLeft' : 'ArrowRight', back = rtl ? 'ArrowRight' : 'ArrowLeft';
    let next = null;
    if (e.key === fwd) next = all[(i + 1) % all.length];
    else if (e.key === back) next = all[(i - 1 + all.length) % all.length];
    else if (e.key === 'Home') next = all[0];
    else if (e.key === 'End') next = all[all.length - 1];
    if (next) { e.preventDefault(); next.focus(); Tabs.show(next); }
  },
};
