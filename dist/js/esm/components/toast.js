// NexUI — toast notifications. toast('Saved!') or toast({ title, message, variant, duration, position }).
import { isBrowser } from '../core.js';
import { t } from '../i18n.js';

const toastContainers = {};

function toastContainer(position) {
  if (toastContainers[position]?.isConnected) return toastContainers[position];
  const c = document.createElement('div');
  c.className = `nx-toast-container is-${position}`;
  c.setAttribute('aria-live', 'polite');
  c.setAttribute('aria-label', t('notifications'));
  document.body.appendChild(c);
  toastContainers[position] = c;
  return c;
}

function dismissToast(el) {
  if (!el || el.classList.contains('is-leaving')) return;
  el.classList.add('is-leaving');
  const done = () => el.remove();
  el.addEventListener('animationend', done, { once: true });
  setTimeout(done, 400);
}

/**
 * @param {string | {title?: string, message: string, variant?: 'success'|'danger'|'warning'|'info', duration?: number, position?: string, html?: boolean}} opts
 * @returns {{ el: HTMLElement, dismiss: () => void }}
 */
export function toast(opts) {
  if (!isBrowser) return { el: null, dismiss() {} };
  const o = typeof opts === 'string' ? { message: opts } : { ...opts };
  const { title, message = '', variant, duration = 4000, position = 'top-end', html = false } = o;
  const el = document.createElement('div');
  el.className = `nx-toast${variant ? ` nx-toast-${variant}` : ''}`;
  el.setAttribute('role', variant === 'danger' || variant === 'warning' ? 'alert' : 'status');

  const body = document.createElement('div');
  body.className = 'nx-toast-body';
  if (title) { const h = document.createElement('div'); h.className = 'nx-toast-title'; h.textContent = title; body.appendChild(h); }
  const msg = document.createElement('div');
  if (html) msg.innerHTML = message; else msg.textContent = message;
  body.appendChild(msg);

  const close = document.createElement('button');
  close.type = 'button'; close.className = 'nx-close'; close.innerHTML = '&times;';
  close.setAttribute('aria-label', t('dismiss'));
  close.addEventListener('click', () => dismissToast(el));

  el.append(body, close);
  const c = toastContainer(position);
  position.startsWith('bottom') ? c.prepend(el) : c.appendChild(el);

  let timer = duration > 0 ? setTimeout(() => dismissToast(el), duration) : null;
  el.addEventListener('mouseenter', () => clearTimeout(timer));
  el.addEventListener('mouseleave', () => { if (duration > 0) timer = setTimeout(() => dismissToast(el), duration); });
  return { el, dismiss: () => dismissToast(el) };
}

toast.success = (message, o) => toast({ ...o, message, variant: 'success' });
toast.error = (message, o) => toast({ ...o, message, variant: 'danger' });
toast.warning = (message, o) => toast({ ...o, message, variant: 'warning' });
toast.info = (message, o) => toast({ ...o, message, variant: 'info' });
