/*! NexUI v1.0.0 | MIT License | https://github.com/abbosjon-dev/NexUI */
(function (global) {
'use strict';
var currentScript = typeof document !== 'undefined' ? document.currentScript : null;
// ---- core.js
// NexUI — shared DOM helpers (framework-agnostic, SSR-safe).
const isBrowser = typeof window !== 'undefined' && typeof document !== 'undefined';

/** Resolve an element from an Element, a selector string or null. */
function resolveEl(target, root) {
  if (!isBrowser || !target) return null;
  if (typeof target === 'string') return (root || document).querySelector(target);
  return target instanceof Element ? target : null;
}

/** Fire a cancelable CustomEvent ("nx:open", "nx:close"...). Returns false if prevented. */
function emit(el, name, detail) {
  const ev = new CustomEvent(`nx:${name}`, { bubbles: true, cancelable: true, detail });
  return el.dispatchEvent(ev);
}

/** Find the element referenced by data-nx-target / href / aria-controls. */
function targetOf(trigger) {
  const sel = trigger.getAttribute('data-nx-target')
    || (trigger.getAttribute('href') || '').replace(/^[^#]*(?=#)/, '')
    || (trigger.getAttribute('aria-controls') ? `#${trigger.getAttribute('aria-controls')}` : '');
  if (!sel || sel === '#') return null;
  try { return document.querySelector(sel); } catch { return null; }
}

const FOCUSABLE = 'a[href], area[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"]), [contenteditable="true"]';
function focusables(container) {
  return [...container.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null || el === document.activeElement);
}

let uidCounter = 0;
function uid(prefix = 'nx') {
  uidCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${uidCounter}`;
}

// ---- locales.js
// NexUI — UI strings. AUTO-GENERATED from src/i18n/*.json by scripts/build.mjs. Do not edit.
const LOCALES = {
  "ar": {
    "name": "العربية",
    "dir": "rtl",
    "close": "إغلاق",
    "open": "فتح",
    "menu": "القائمة",
    "toggleNavigation": "تبديل التنقل",
    "loading": "جارٍ التحميل…",
    "previous": "السابق",
    "next": "التالي",
    "page": "صفحة",
    "of": "من",
    "search": "بحث",
    "noResults": "لا توجد نتائج",
    "required": "هذا الحقل مطلوب",
    "cancel": "إلغاء",
    "confirm": "تأكيد",
    "ok": "موافق",
    "error": "خطأ",
    "success": "نجاح",
    "warning": "تحذير",
    "info": "معلومات",
    "toggleTheme": "تبديل السمة",
    "light": "فاتح",
    "dark": "داكن",
    "auto": "النظام",
    "dismiss": "تجاهل",
    "notifications": "الإشعارات"
  },
  "de": {
    "name": "Deutsch",
    "dir": "ltr",
    "close": "Schließen",
    "open": "Öffnen",
    "menu": "Menü",
    "toggleNavigation": "Navigation umschalten",
    "loading": "Wird geladen…",
    "previous": "Zurück",
    "next": "Weiter",
    "page": "Seite",
    "of": "von",
    "search": "Suchen",
    "noResults": "Keine Ergebnisse",
    "required": "Pflichtfeld",
    "cancel": "Abbrechen",
    "confirm": "Bestätigen",
    "ok": "OK",
    "error": "Fehler",
    "success": "Erfolg",
    "warning": "Warnung",
    "info": "Info",
    "toggleTheme": "Design wechseln",
    "light": "Hell",
    "dark": "Dunkel",
    "auto": "System",
    "dismiss": "Ausblenden",
    "notifications": "Benachrichtigungen"
  },
  "en": {
    "name": "English",
    "dir": "ltr",
    "close": "Close",
    "open": "Open",
    "menu": "Menu",
    "toggleNavigation": "Toggle navigation",
    "loading": "Loading…",
    "previous": "Previous",
    "next": "Next",
    "page": "Page",
    "of": "of",
    "search": "Search",
    "noResults": "No results found",
    "required": "This field is required",
    "cancel": "Cancel",
    "confirm": "Confirm",
    "ok": "OK",
    "error": "Error",
    "success": "Success",
    "warning": "Warning",
    "info": "Info",
    "toggleTheme": "Toggle theme",
    "light": "Light",
    "dark": "Dark",
    "auto": "System",
    "dismiss": "Dismiss",
    "notifications": "Notifications"
  },
  "es": {
    "name": "Español",
    "dir": "ltr",
    "close": "Cerrar",
    "open": "Abrir",
    "menu": "Menú",
    "toggleNavigation": "Alternar navegación",
    "loading": "Cargando…",
    "previous": "Anterior",
    "next": "Siguiente",
    "page": "Página",
    "of": "de",
    "search": "Buscar",
    "noResults": "Sin resultados",
    "required": "Campo obligatorio",
    "cancel": "Cancelar",
    "confirm": "Confirmar",
    "ok": "Aceptar",
    "error": "Error",
    "success": "Éxito",
    "warning": "Advertencia",
    "info": "Información",
    "toggleTheme": "Cambiar tema",
    "light": "Claro",
    "dark": "Oscuro",
    "auto": "Sistema",
    "dismiss": "Descartar",
    "notifications": "Notificaciones"
  },
  "fa": {
    "name": "فارسی",
    "dir": "rtl",
    "close": "بستن",
    "open": "باز کردن",
    "menu": "منو",
    "toggleNavigation": "تغییر ناوبری",
    "loading": "در حال بارگذاری…",
    "previous": "قبلی",
    "next": "بعدی",
    "page": "صفحه",
    "of": "از",
    "search": "جستجو",
    "noResults": "نتیجه‌ای یافت نشد",
    "required": "این فیلد الزامی است",
    "cancel": "لغو",
    "confirm": "تأیید",
    "ok": "باشه",
    "error": "خطا",
    "success": "موفق",
    "warning": "هشدار",
    "info": "اطلاعات",
    "toggleTheme": "تغییر پوسته",
    "light": "روشن",
    "dark": "تیره",
    "auto": "سیستم",
    "dismiss": "رد کردن",
    "notifications": "اعلان‌ها"
  },
  "fr": {
    "name": "Français",
    "dir": "ltr",
    "close": "Fermer",
    "open": "Ouvrir",
    "menu": "Menu",
    "toggleNavigation": "Afficher/masquer la navigation",
    "loading": "Chargement…",
    "previous": "Précédent",
    "next": "Suivant",
    "page": "Page",
    "of": "sur",
    "search": "Rechercher",
    "noResults": "Aucun résultat",
    "required": "Champ obligatoire",
    "cancel": "Annuler",
    "confirm": "Confirmer",
    "ok": "OK",
    "error": "Erreur",
    "success": "Succès",
    "warning": "Avertissement",
    "info": "Info",
    "toggleTheme": "Changer de thème",
    "light": "Clair",
    "dark": "Sombre",
    "auto": "Système",
    "dismiss": "Ignorer",
    "notifications": "Notifications"
  },
  "hi": {
    "name": "हिन्दी",
    "dir": "ltr",
    "close": "बंद करें",
    "open": "खोलें",
    "menu": "मेनू",
    "toggleNavigation": "नेविगेशन टॉगल करें",
    "loading": "लोड हो रहा है…",
    "previous": "पिछला",
    "next": "अगला",
    "page": "पृष्ठ",
    "of": "का",
    "search": "खोजें",
    "noResults": "कोई परिणाम नहीं",
    "required": "यह फ़ील्ड आवश्यक है",
    "cancel": "रद्द करें",
    "confirm": "पुष्टि करें",
    "ok": "ठीक है",
    "error": "त्रुटि",
    "success": "सफल",
    "warning": "चेतावनी",
    "info": "जानकारी",
    "toggleTheme": "थीम बदलें",
    "light": "हल्का",
    "dark": "गहरा",
    "auto": "सिस्टम",
    "dismiss": "खारिज करें",
    "notifications": "सूचनाएँ"
  },
  "ja": {
    "name": "日本語",
    "dir": "ltr",
    "close": "閉じる",
    "open": "開く",
    "menu": "メニュー",
    "toggleNavigation": "ナビゲーションの切替",
    "loading": "読み込み中…",
    "previous": "前へ",
    "next": "次へ",
    "page": "ページ",
    "of": "/",
    "search": "検索",
    "noResults": "結果が見つかりません",
    "required": "必須項目です",
    "cancel": "キャンセル",
    "confirm": "確認",
    "ok": "OK",
    "error": "エラー",
    "success": "成功",
    "warning": "警告",
    "info": "情報",
    "toggleTheme": "テーマ切替",
    "light": "ライト",
    "dark": "ダーク",
    "auto": "システム",
    "dismiss": "閉じる",
    "notifications": "通知"
  },
  "kk": {
    "name": "Қазақша",
    "dir": "ltr",
    "close": "Жабу",
    "open": "Ашу",
    "menu": "Мәзір",
    "toggleNavigation": "Навигацияны ауыстыру",
    "loading": "Жүктелуде…",
    "previous": "Алдыңғы",
    "next": "Келесі",
    "page": "Бет",
    "of": "/",
    "search": "Іздеу",
    "noResults": "Ештеңе табылмады",
    "required": "Міндетті өріс",
    "cancel": "Болдырмау",
    "confirm": "Растау",
    "ok": "OK",
    "error": "Қате",
    "success": "Сәтті",
    "warning": "Ескерту",
    "info": "Ақпарат",
    "toggleTheme": "Тақырыпты ауыстыру",
    "light": "Жарық",
    "dark": "Қараңғы",
    "auto": "Жүйелік",
    "dismiss": "Жабу",
    "notifications": "Хабарландырулар"
  },
  "ko": {
    "name": "한국어",
    "dir": "ltr",
    "close": "닫기",
    "open": "열기",
    "menu": "메뉴",
    "toggleNavigation": "탐색 전환",
    "loading": "로딩 중…",
    "previous": "이전",
    "next": "다음",
    "page": "페이지",
    "of": "/",
    "search": "검색",
    "noResults": "결과 없음",
    "required": "필수 입력 항목입니다",
    "cancel": "취소",
    "confirm": "확인",
    "ok": "확인",
    "error": "오류",
    "success": "성공",
    "warning": "경고",
    "info": "정보",
    "toggleTheme": "테마 전환",
    "light": "라이트",
    "dark": "다크",
    "auto": "시스템",
    "dismiss": "닫기",
    "notifications": "알림"
  },
  "ru": {
    "name": "Русский",
    "dir": "ltr",
    "close": "Закрыть",
    "open": "Открыть",
    "menu": "Меню",
    "toggleNavigation": "Переключить навигацию",
    "loading": "Загрузка…",
    "previous": "Назад",
    "next": "Далее",
    "page": "Страница",
    "of": "из",
    "search": "Поиск",
    "noResults": "Ничего не найдено",
    "required": "Обязательное поле",
    "cancel": "Отмена",
    "confirm": "Подтвердить",
    "ok": "ОК",
    "error": "Ошибка",
    "success": "Успешно",
    "warning": "Предупреждение",
    "info": "Информация",
    "toggleTheme": "Сменить тему",
    "light": "Светлая",
    "dark": "Тёмная",
    "auto": "Системная",
    "dismiss": "Скрыть",
    "notifications": "Уведомления"
  },
  "tr": {
    "name": "Türkçe",
    "dir": "ltr",
    "close": "Kapat",
    "open": "Aç",
    "menu": "Menü",
    "toggleNavigation": "Gezinmeyi aç/kapat",
    "loading": "Yükleniyor…",
    "previous": "Önceki",
    "next": "Sonraki",
    "page": "Sayfa",
    "of": "/",
    "search": "Ara",
    "noResults": "Sonuç bulunamadı",
    "required": "Bu alan zorunludur",
    "cancel": "İptal",
    "confirm": "Onayla",
    "ok": "Tamam",
    "error": "Hata",
    "success": "Başarılı",
    "warning": "Uyarı",
    "info": "Bilgi",
    "toggleTheme": "Temayı değiştir",
    "light": "Açık",
    "dark": "Koyu",
    "auto": "Sistem",
    "dismiss": "Kapat",
    "notifications": "Bildirimler"
  },
  "uz-Cyrl": {
    "name": "Ўзбекча",
    "dir": "ltr",
    "close": "Ёпиш",
    "open": "Очиш",
    "menu": "Меню",
    "toggleNavigation": "Навигацияни очиш/ёпиш",
    "loading": "Юкланмоқда…",
    "previous": "Олдинги",
    "next": "Кейинги",
    "page": "Саҳифа",
    "of": "дан",
    "search": "Қидириш",
    "noResults": "Ҳеч нарса топилмади",
    "required": "Бу майдон тўлдирилиши шарт",
    "cancel": "Бекор қилиш",
    "confirm": "Тасдиқлаш",
    "ok": "OK",
    "error": "Хатолик",
    "success": "Муваффақиятли",
    "warning": "Огоҳлантириш",
    "info": "Маълумот",
    "toggleTheme": "Мавзуни алмаштириш",
    "light": "Ёруғ",
    "dark": "Қоронғи",
    "auto": "Тизим",
    "dismiss": "Ёпиш",
    "notifications": "Билдиришномалар"
  },
  "uz": {
    "name": "Oʻzbekcha",
    "dir": "ltr",
    "close": "Yopish",
    "open": "Ochish",
    "menu": "Menyu",
    "toggleNavigation": "Navigatsiyani ochish/yopish",
    "loading": "Yuklanmoqda…",
    "previous": "Oldingi",
    "next": "Keyingi",
    "page": "Sahifa",
    "of": "dan",
    "search": "Qidirish",
    "noResults": "Hech narsa topilmadi",
    "required": "Bu maydon toʻldirilishi shart",
    "cancel": "Bekor qilish",
    "confirm": "Tasdiqlash",
    "ok": "OK",
    "error": "Xatolik",
    "success": "Muvaffaqiyatli",
    "warning": "Ogohlantirish",
    "info": "Maʼlumot",
    "toggleTheme": "Mavzuni almashtirish",
    "light": "Yorugʻ",
    "dark": "Qorongʻi",
    "auto": "Tizim",
    "dismiss": "Yopish",
    "notifications": "Bildirishnomalar"
  },
  "zh": {
    "name": "中文",
    "dir": "ltr",
    "close": "关闭",
    "open": "打开",
    "menu": "菜单",
    "toggleNavigation": "切换导航",
    "loading": "加载中…",
    "previous": "上一页",
    "next": "下一页",
    "page": "页",
    "of": "/",
    "search": "搜索",
    "noResults": "未找到结果",
    "required": "此字段为必填项",
    "cancel": "取消",
    "confirm": "确认",
    "ok": "确定",
    "error": "错误",
    "success": "成功",
    "warning": "警告",
    "info": "信息",
    "toggleTheme": "切换主题",
    "light": "浅色",
    "dark": "深色",
    "auto": "跟随系统",
    "dismiss": "忽略",
    "notifications": "通知"
  }
};

// ---- i18n.js
// NexUI — tiny i18n layer: UI strings, RTL handling and Intl formatting helpers.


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
function addLocale(tag, messages) {
  i18nState.messages[tag] = { ...(i18nState.messages[tag] || i18nState.messages.en), ...messages };
}

/** Translate a key; supports {placeholders}. Falls back to English, then to the key. */
function t(key, params) {
  const dict = i18nState.messages[i18nState.locale] || {};
  let str = dict[key] ?? i18nState.messages.en[key] ?? key;
  if (params) str = str.replace(/\{(\w+)\}/g, (_, p) => (params[p] ?? `{${p}}`));
  return str;
}

const isRtl = (tag = i18nState.locale) => (i18nState.messages[tag]?.dir === 'rtl') || RTL_LANGS.includes(String(tag).split(/[-_]/)[0]);
const getLocale = () => i18nState.locale;
const getLocales = () => Object.keys(i18nState.messages);

/**
 * Switch language. Updates <html lang> and dir (unless applyToDocument=false)
 * and fires "nx:localechange" on document.
 */
function setLocale(tag, { applyToDocument = true } = {}) {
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
function detectLocale() {
  if (!isBrowser) return 'en';
  const candidates = [document.documentElement.lang, ...(navigator.languages || [navigator.language])].filter(Boolean);
  for (const c of candidates) { const m = matchLocale(c); if (m !== 'en' || /^en/i.test(c)) return m; }
  return 'en';
}

const formatNumber = (n, opts) => new Intl.NumberFormat(i18nState.locale, opts).format(n);
const formatCurrency = (n, currency = 'USD', opts) => new Intl.NumberFormat(i18nState.locale, { style: 'currency', currency, ...opts }).format(n);
const formatDate = (d, opts = { dateStyle: 'medium' }) => new Intl.DateTimeFormat(i18nState.locale, opts).format(d instanceof Date ? d : new Date(d));
const formatRelative = (value, unit = 'day') => new Intl.RelativeTimeFormat(i18nState.locale, { numeric: 'auto' }).format(value, unit);

// ---- theme.js
// NexUI — light / dark / auto theme switching with persistence.

const THEME_KEY = 'nx-theme';
const THEMES = ['light', 'dark', 'auto'];

function getTheme() {
  if (!isBrowser) return 'light';
  return document.documentElement.getAttribute('data-nx-theme') || 'light';
}

/** Resolved theme actually shown ("auto" -> "light" | "dark"). */
function getResolvedTheme() {
  const th = getTheme();
  if (th !== 'auto') return th;
  return isBrowser && window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function setTheme(theme, { persist = true } = {}) {
  if (!isBrowser || !THEMES.includes(theme)) return;
  document.documentElement.setAttribute('data-nx-theme', theme);
  if (persist) { try { localStorage.setItem(THEME_KEY, theme); } catch { /* private mode */ } }
  document.querySelectorAll('[data-nx-theme-toggle]').forEach((b) => b.setAttribute('aria-pressed', String(getResolvedTheme() === 'dark')));
  document.dispatchEvent(new CustomEvent('nx:themechange', { detail: { theme, resolved: getResolvedTheme() } }));
}

function toggleTheme() {
  setTheme(getResolvedTheme() === 'dark' ? 'light' : 'dark');
}

/** Restore the saved theme (call as early as possible to avoid a flash). */
function restoreTheme(fallback = 'light') {
  if (!isBrowser) return;
  let saved = null;
  try { saved = localStorage.getItem(THEME_KEY); } catch { /* ignore */ }
  setTheme(saved || document.documentElement.getAttribute('data-nx-theme') || fallback, { persist: false });
}

// ---- components/collapse.js
// NexUI — collapse (navbar menus, show/hide panels).

const Collapse = {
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

// ---- components/modal.js
// NexUI — accessible modal: focus trap, ESC, backdrop click, scroll lock, focus restore.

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

const Modal = {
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
const Drawer = Modal;

// ---- components/dropdown.js
// NexUI — dropdown menu with keyboard navigation.

function dropdownItems(dd) {
  return [...dd.querySelectorAll('.nx-dropdown-item:not([disabled]):not(.is-disabled)')];
}

const Dropdown = {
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

// ---- components/tabs.js
// NexUI — accessible tabs (WAI-ARIA tabs pattern, arrow-key navigation, RTL aware).

function tabsOf(tab) {
  const list = tab.closest('.nx-tabs, [role="tablist"]');
  return list ? [...list.querySelectorAll('.nx-tab, [role="tab"]')] : [tab];
}

const Tabs = {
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

// ---- components/toast.js
// NexUI — toast notifications. toast('Saved!') or toast({ title, message, variant, duration, position }).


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
function toast(opts) {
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

// ---- index.js
// NexUI — JavaScript entry. Import only what you need:
//   import { Modal, toast } from 'nexui/js';
// or load dist/js/nexui.js with a <script> tag (exposes window.NexUI and auto-inits).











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
function init({ locale, theme } = {}) {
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
function destroy() {
  if (!isBrowser || !initialized) return;
  document.removeEventListener('click', onDocClick);
  document.removeEventListener('keydown', onDocKeydown);
  document.removeEventListener('change', onDocChange);
  initialized = false;
}

const NexUI = {
  init, destroy, Collapse, Modal, Drawer, Dropdown, Tabs, toast,
  setTheme, getTheme, getResolvedTheme, toggleTheme, restoreTheme,
  t, setLocale, getLocale, getLocales, addLocale, detectLocale, isRtl, formatNumber, formatCurrency, formatDate, formatRelative,
};

if (typeof module === 'object' && module.exports) { module.exports = NexUI; }
if (global) {
  global.NexUI = NexUI;
  var autoInit = currentScript && currentScript.getAttribute('data-nx-auto-init');
  if (isBrowser && autoInit !== 'false') {
    var opts = { locale: currentScript && currentScript.getAttribute('data-nx-locale') || undefined };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { NexUI.init(opts); });
    else NexUI.init(opts);
  }
}
})(typeof window !== 'undefined' ? window : typeof globalThis !== 'undefined' ? globalThis : this);
