// NexUI — TypeScript declarations for the JavaScript API.
export type Target = Element | string | null | undefined;
export type Variant = 'success' | 'danger' | 'warning' | 'info';
export type ToastPosition = 'top-end' | 'top-start' | 'top-center' | 'bottom-end' | 'bottom-start' | 'bottom-center';
export type ThemeName = 'light' | 'dark' | 'auto';

export interface ToastOptions {
  title?: string;
  message: string;
  variant?: Variant;
  /** ms; 0 = sticky. Default 4000 */
  duration?: number;
  position?: ToastPosition;
  /** Treat message as HTML (only with trusted content). */
  html?: boolean;
}
export interface ToastHandle { el: HTMLElement | null; dismiss(): void; }
export interface ToastFn {
  (opts: string | ToastOptions): ToastHandle;
  success(message: string, opts?: Partial<ToastOptions>): ToastHandle;
  error(message: string, opts?: Partial<ToastOptions>): ToastHandle;
  warning(message: string, opts?: Partial<ToastOptions>): ToastHandle;
  info(message: string, opts?: Partial<ToastOptions>): ToastHandle;
}

export declare const Modal: { open(t: Target): void; close(t: Target): void; toggle(t: Target): void };
export declare const Drawer: typeof Modal;
export declare const Collapse: { toggle(t: Target, force?: boolean): void; open(t: Target): void; close(t: Target): void };
export declare const Dropdown: { open(el: Element | null): void; close(el: Element | null, o?: { focusTrigger?: boolean }): void; toggle(el: Element | null): void; closeAll(except?: Element): void };
export declare const Tabs: { show(tab: Element | null): void; enhance(root?: ParentNode): void };
export declare const toast: ToastFn;

export declare function setTheme(theme: ThemeName, opts?: { persist?: boolean }): void;
export declare function getTheme(): ThemeName;
export declare function getResolvedTheme(): 'light' | 'dark';
export declare function toggleTheme(): void;
export declare function restoreTheme(fallback?: ThemeName): void;

export declare function t(key: string, params?: Record<string, string | number>): string;
export declare function setLocale(tag: string, opts?: { applyToDocument?: boolean }): string;
export declare function getLocale(): string;
export declare function getLocales(): string[];
export declare function addLocale(tag: string, messages: Record<string, string>): void;
export declare function detectLocale(): string;
export declare function isRtl(tag?: string): boolean;
export declare function formatNumber(n: number, opts?: Intl.NumberFormatOptions): string;
export declare function formatCurrency(n: number, currency?: string, opts?: Intl.NumberFormatOptions): string;
export declare function formatDate(d: Date | string | number, opts?: Intl.DateTimeFormatOptions): string;
export declare function formatRelative(value: number, unit?: Intl.RelativeTimeFormatUnit): string;

export declare function init(opts?: { locale?: string; theme?: ThemeName }): void;
export declare function destroy(): void;

declare const NexUI: {
  init: typeof init; destroy: typeof destroy;
  Modal: typeof Modal; Drawer: typeof Drawer; Collapse: typeof Collapse; Dropdown: typeof Dropdown; Tabs: typeof Tabs; toast: ToastFn;
  setTheme: typeof setTheme; getTheme: typeof getTheme; getResolvedTheme: typeof getResolvedTheme; toggleTheme: typeof toggleTheme; restoreTheme: typeof restoreTheme;
  t: typeof t; setLocale: typeof setLocale; getLocale: typeof getLocale; getLocales: typeof getLocales; addLocale: typeof addLocale; detectLocale: typeof detectLocale; isRtl: typeof isRtl;
  formatNumber: typeof formatNumber; formatCurrency: typeof formatCurrency; formatDate: typeof formatDate; formatRelative: typeof formatRelative;
};
export { NexUI };
export default NexUI;

declare global {
  interface Window { NexUI: typeof NexUI }
  interface HTMLElementEventMap {
    'nx:open': CustomEvent; 'nx:opened': CustomEvent; 'nx:close': CustomEvent; 'nx:closed': CustomEvent; 'nx:tabshow': CustomEvent;
  }
  interface DocumentEventMap {
    'nx:themechange': CustomEvent<{ theme: ThemeName; resolved: 'light' | 'dark' }>;
    'nx:localechange': CustomEvent<{ locale: string; dir: 'ltr' | 'rtl' }>;
  }
}
