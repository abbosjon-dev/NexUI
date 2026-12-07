// NexUI — accessible modal: focus trap, ESC, backdrop click, scroll lock, focus restore.
import { resolveEl, emit, focusables } from '../core.js';

const modalStack = [];
let savedOverflow = '';

function onModalKeydown(e) {
  const top = modalStack[modalStack.length - 1];
  if (!top) return;
  if (e.key === 'Escape' && top.el.getAttribute('data-nx-keyboard') !== 'false') { e.preventDefault(); Modal.close(top.el); return; }
  if (e.key !== 'Tab') return;
  const items = focusables(top.el);
  if (!items.length) { e.preventDefault(); return; }
  const first = items[0], last = items[items.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
}

function onModalBackdrop(e) {
  const top = modalStack[modalStack.length - 1];
  if (!top || top.el.getAttribute('data-nx-backdrop') === 'static') return;
  const isDrawer = top.el.classList.contains('nx-drawer');
  if (e.target === top.el || (isDrawer && !top.el.contains(e.target))) Modal.close(top.el);
}

export const Modal = {
  open(target) {
    const el = resolveEl(target);
    if (!el || el.classList.contains('is-open')) return;
    if (!emit(el, 'open')) return;
    if (el instanceof HTMLDialogElement) { el.showModal(); emit(el, 'opened'); return; }
    modalStack.push({ el, returnFocus: document.activeElement });
    el.classList.add('is-open');
    el.setAttribute('aria-modal', 'true');
    if (!el.hasAttribute('role')) el.setAttribute('role', 'dialog');
    el.removeAttribute('aria-hidden');
    if (modalStack.length === 1) {
      savedOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      document.addEventListener('keydown', onModalKeydown);
      el.ownerDocument.addEventListener('mousedown', onModalBackdrop);
    }
    const auto = el.querySelector('[autofocus]') || focusables(el)[0] || el;
    if (auto === el) el.setAttribute('tabindex', '-1');
    requestAnimationFrame(() => auto.focus());
    emit(el, 'opened');
  },
  close(target) {
    const el = resolveEl(target);
    if (!el) return;
    if (!emit(el, 'close')) return;
    if (el instanceof HTMLDialogElement) { el.close(); emit(el, 'closed'); return; }
    const idx = modalStack.findIndex((m) => m.el === el);
    if (idx === -1) return;
    const [{ returnFocus }] = modalStack.splice(idx, 1);
    el.classList.remove('is-open');
    el.setAttribute('aria-hidden', 'true');
    if (!modalStack.length) {
      document.body.style.overflow = savedOverflow;
      document.removeEventListener('keydown', onModalKeydown);
      document.removeEventListener('mousedown', onModalBackdrop);
    }
    if (returnFocus && typeof returnFocus.focus === 'function') returnFocus.focus();
    emit(el, 'closed');
  },
  toggle(target) {
    const el = resolveEl(target);
    if (!el) return;
    (el.classList.contains('is-open') || el.open) ? Modal.close(el) : Modal.open(el);
  },
};

/** Drawer / offcanvas shares the modal behaviour. */
export const Drawer = Modal;
