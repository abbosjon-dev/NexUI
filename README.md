# ⬢ NexUI

**Bitta dizayn tizimi — barcha tillar, barcha platformalar.**
Bootstrap uslubidagi CSS framework + bitta manbadan (design tokens) **16 ta platforma/til** uchun avtomatik generatsiya qilinadigan dizayn kodi. Web, mobil va desktop. Tashqi bog'liqliklarsiz (zero-dependency). Faqat kerakli qismini oling.

🇬🇧 [English README](docs/README.en.md)

| | |
|---|---|
| 🎨 **CSS framework** | 15+ komponent, 12-ustunli grid, ~2000 responsive utility klass |
| 🌍 **Ko'p tilli (i18n)** | 15 til (oʻzbek lotin/kirill, rus, qozoq, turk, arab, fors, xitoy...) + **RTL** to'liq qo'llab-quvvatlanadi |
| 🌗 **Mavzular** | Light / Dark / Auto (OS bo'yicha), saqlanadi |
| 📱 **Ko'p platforma** | Flutter, SwiftUI, Jetpack Compose, React Native, .NET MAUI/WPF, PyQt, Go, Rust, Java, PHP, Ruby... |
| 🧩 **Modulli** | Har bir komponent alohida fayl; CLI bilan o'zingizga kerakli to'plamni yig'ing |
| ♿ **Accessibility** | WCAG AA kontrast (avtomatik tekshiriladi), fokus tuzog'i, klaviatura navigatsiyasi, ARIA |
| ⚡ **Yengil** | To‘liq CSS ≈ 20 KB gzip, JS ≈ 10 KB gzip. Faqat tugma kerakmi? ≈ 3.5 KB |

---

## Mundarija
- [Tez boshlash](#tez-boshlash)
- [Arxitektura](#arxitektura)
- [Faqat keraklisini olish](#faqat-keraklisini-olish)
- [Komponentlar](#komponentlar)
- [Utility klasslar](#utility-klasslar)
- [JavaScript API](#javascript-api)
- [Ko'p tillilik va RTL](#kop-tillilik-va-rtl)
- [Mavzular va o'z brendingiz](#mavzular-va-oz-brendingiz)
- [Boshqa platformalar va tillar](#boshqa-platformalar-va-tillar)
- [CLI](#cli)
- [Loyiha tuzilmasi](#loyiha-tuzilmasi)

---

## Tez boshlash

### 1. CDN (eng oson — har qanday backend: PHP, Python, Ruby, Java, C#, Go...)

```html
<!DOCTYPE html>
<html lang="uz" data-nx-theme="auto">
<head>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/abbosjon-dev/NexUI@main/dist/css/nexui.min.css">
</head>
<body>
  <div class="nx-container nx-py-8">
    <button class="nx-btn nx-btn-primary" onclick="NexUI.toast.success('Salom!')">Bosing</button>
  </div>
  <script src="https://cdn.jsdelivr.net/gh/abbosjon-dev/NexUI@main/dist/js/nexui.min.js"></script>
</body>
</html>
```

### 2. npm (React, Vue, Angular, Svelte, Next.js, Nuxt, Vite, Electron, Tauri...)

```bash
npm i github:abbosjon-dev/NexUI
```

```js
import 'nexui/css';                       // butun CSS
import { init, toast, Modal } from 'nexui';
init({ locale: 'uz' });
```

### 3. Fayllarni nusxalash
`dist/css/nexui.min.css` va `dist/js/nexui.min.js` ni loyihangizga ko'chiring. Hammasi shu.

To'liq misollar: [`examples/`](examples) — HTML, React, Vue, Angular, Svelte, Laravel, Django, React Native, Flutter, SwiftUI, Compose, .NET MAUI, PyQt, Go, Rust.

Demo: `npm run docs` → http://localhost:5173/docs/

---

## Arxitektura

```
                  tokens/tokens.json   ← YAGONA MANBA (ranglar, spacing, radius, shrift, soya, breakpoint...)
                          │
            scripts/build.mjs  (yoki: npx nexui build)
                          │
   ┌──────────────┬───────┴────────┬──────────────────────────────────────────┐
   ▼              ▼                ▼                                          ▼
 CSS vars    Grid + 2000      Web komponentlar                        16 ta platforma
 light/dark  utility klass    (button, modal...)        Flutter · SwiftUI · Compose · Android XML
                                                       React Native · .NET (C#/XAML) · Python · Go
                                                       Rust · Java · PHP · Ruby · SCSS · Less · JS/TS · Tailwind
```

Rangni bir marta `tokens.json` da o'zgartirasiz — web sayt, iOS, Android, desktop ilovangiz bir xil ko'rinadi.

---

## Faqat keraklisini olish

**A) Tayyor modul fayllari** — `dist/css/modules/` da har bir komponent alohida:

```html
<link rel="stylesheet" href="dist/css/nexui-core.min.css">        <!-- tokenlar + reset + base (majburiy) -->
<link rel="stylesheet" href="dist/css/modules/button.css">
<link rel="stylesheet" href="dist/css/modules/utilities-spacing.css">
```

**B) Maxsus to'plam (CLI)** — tanlangan modullar, o'z rangingiz, o'z prefiksingiz:

```bash
npx nexui build -m button,card,form,grid,utilities/spacing --primary "#7c3aed" --locales uz,ru
```

**C) JS — tree-shaking**: `import { toast } from 'nexui'` — bundler faqat `toast` ni oladi.

**D) Konfiguratsiya fayli**: `npx nexui init` → `nexui.config.json`:

```json
{
  "prefix": "nx",
  "modules": ["core", "layout", "button", "card", "form", "utilities"],
  "brand": { "primary": "#7c3aed", "success": "#16a34a" },
  "tokens": { "radius": { "md": "0.375rem" }, "font": { "family": { "sans": "Inter, sans-serif" } } },
  "platforms": ["css", "flutter", "swift"],
  "locales": ["uz", "ru", "en"],
  "outDir": "nexui"
}
```

Modullar ro'yxati: `npx nexui list`

| Guruh | Modullar |
|---|---|
| core | `tokens`, `reset`, `base` |
| layout | `container`, `grid` |
| components | `button`, `card`, `alert`, `badge`, `form`, `navbar`, `modal`, `dropdown`, `tabs`, `toast`, `table`, `feedback`, `avatar`, `navigation`, `tooltip` |
| utilities | `spacing`, `display`, `flex`, `text`, `colors`, `sizing`, `border`, `effects`, `position` |

---

## Komponentlar

```html
<!-- Tugmalar -->
<button class="nx-btn nx-btn-primary">Primary</button>
<button class="nx-btn nx-btn-outline-primary nx-btn-lg">Outline</button>
<button class="nx-btn nx-btn-soft nx-btn-pill">Soft</button>
<button class="nx-btn nx-btn-primary is-loading">Loading</button>

<!-- Karta -->
<div class="nx-card nx-card-hover">
  <div class="nx-card-body">
    <h3 class="nx-card-title">Sarlavha</h3>
    <p class="nx-card-text">Matn</p>
  </div>
</div>

<!-- Forma -->
<div class="nx-field">
  <label class="nx-label is-required" for="e">Email</label>
  <input id="e" class="nx-input" type="email">
  <span class="nx-help">Yordamchi matn</span>
</div>
<label class="nx-switch"><input type="checkbox" role="switch"> Bildirishnomalar</label>

<!-- Modal -->
<button class="nx-btn" data-nx-toggle="modal" data-nx-target="#m">Ochish</button>
<div class="nx-modal" id="m" aria-hidden="true">
  <div class="nx-modal-content">
    <div class="nx-modal-header"><h3 class="nx-modal-title">Salom</h3><button class="nx-close" data-nx-dismiss="modal">×</button></div>
    <div class="nx-modal-body">...</div>
  </div>
</div>

<!-- Dropdown -->
<div class="nx-dropdown">
  <button class="nx-btn" data-nx-toggle="dropdown" aria-expanded="false">Menyu</button>
  <div class="nx-dropdown-menu"><button class="nx-dropdown-item">Tahrirlash</button></div>
</div>

<!-- Tabs -->
<div class="nx-tabs">
  <button class="nx-tab is-active" data-nx-toggle="tab" data-nx-target="#t1">Bir</button>
  <button class="nx-tab" data-nx-toggle="tab" data-nx-target="#t2">Ikki</button>
</div>
<div id="t1" class="nx-tab-panel is-active">...</div>
<div id="t2" class="nx-tab-panel">...</div>

<!-- Accordion (JS kerak emas — native <details>) -->
<div class="nx-accordion"><details><summary>Savol</summary><div class="nx-accordion-body">Javob</div></details></div>
```

To'liq ro'yxat: button, button-group, card, alert, badge, form (input, select, textarea, checkbox, radio, switch, range, input-group), navbar, modal, drawer, dropdown, tabs/pills, toast, table (mobilda kartochkaga aylanadi), progress, spinner, skeleton, avatar, breadcrumb, pagination, list-group, accordion, tooltip.

---

## Utility klasslar

Responsive infiks: `sm` (576px), `md` (768px), `lg` (992px), `xl` (1200px), `2xl` (1400px).

```html
<div class="nx-d-none nx-d-md-flex nx-gap-4 nx-p-4 nx-p-lg-8 nx-items-center nx-justify-between">
<div class="nx-row nx-g-4">
  <div class="nx-col-12 nx-col-md-6 nx-col-lg-4">...</div>
</div>
<div class="nx-grid nx-grid-cols-2 nx-grid-cols-lg-4">...</div>
<div class="nx-auto-grid">...</div>   <!-- media query'siz avtomatik responsive -->
```

| Kategoriya | Misollar |
|---|---|
| Spacing | `nx-m-4` `nx-mt-2` `nx-px-6` `nx-mx-auto` `nx-gap-3` `nx-p-md-8` |
| Display | `nx-d-none` `nx-d-flex` `nx-d-lg-grid` `nx-d-print-none` |
| Flex | `nx-flex-col` `nx-justify-between` `nx-items-center` `nx-flex-1` `nx-flex-md-row` |
| Matn | `nx-text-center` `nx-text-2xl` `nx-fw-bold` `nx-truncate` `nx-line-clamp-2` |
| Rang | `nx-text-primary` `nx-bg-success-subtle` `nx-text-muted` `nx-bg-gray-100` |
| O'lcham | `nx-w-100` `nx-h-screen` `nx-aspect-video` `nx-object-cover` |
| Chegara | `nx-border` `nx-rounded-lg` `nx-rounded-full` `nx-border-primary` |
| Effekt | `nx-shadow-md` `nx-opacity-50` `nx-overflow-auto` `nx-cursor-pointer` |
| Pozitsiya | `nx-sticky-top` `nx-absolute` `nx-inset-0` `nx-z-modal` |

> Barcha `margin/padding` — **logical properties** (`ms` = margin-inline-start). RTL'da avtomatik teskari ishlaydi.
>
> CSS `@layer` ishlatiladi: sizning oddiy CSS'ingiz har doim NexUI'dan ustun — `!important` kerak emas.

---

## JavaScript API

JS ixtiyoriy — faqat interaktiv komponentlar uchun. Global **event delegation** ishlatiladi, shuning uchun React, Vue, Angular, HTMX, Livewire, Blazor keyinroq chizgan elementlar ham qayta init'siz ishlaydi.

```js
import { init, Modal, Drawer, Dropdown, Tabs, Collapse, toast,
         setTheme, toggleTheme, setLocale, t, formatCurrency } from 'nexui';

init({ locale: 'uz', theme: 'auto' });

Modal.open('#myModal');            // yoki Element
toast('Oddiy xabar');
toast.success('Saqlandi', { title: 'OK', position: 'bottom-end', duration: 3000 });
toast.error('Xatolik!');
setTheme('dark');                  // 'light' | 'dark' | 'auto'
setLocale('ru');                   // <html lang dir> ham yangilanadi
formatCurrency(150000, 'UZS');     // "150 000,00 soʻm" (joriy tilga ko‘ra)

document.addEventListener('nx:themechange', (e) => console.log(e.detail.resolved));
el.addEventListener('nx:open', (e) => { if (!ok) e.preventDefault(); });   // bekor qilish mumkin
```

Data-API (JS yozmasdan):

| Atribut | Vazifa |
|---|---|
| `data-nx-toggle="modal \| drawer \| dropdown \| collapse \| tab"` + `data-nx-target="#id"` | Ochish/yopish |
| `data-nx-dismiss="modal \| alert \| toast"` | Yopish / o'chirish |
| `data-nx-theme-toggle` (yoki `="dark"`) | Mavzuni almashtirish |
| `data-nx-locale="ru"` / `<select data-nx-locale-select>` | Tilni almashtirish |
| `data-nx-i18n="close"` / `data-nx-i18n-label="close"` | Matn / aria-label tarjimasi |
| `data-nx-backdrop="static"` / `data-nx-keyboard="false"` | Modal fon/ESC bilan yopilmasin |

TypeScript tiplari: `dist/js/esm/index.d.ts`.

---

## Ko'p tillilik va RTL

15 til tayyor: `uz`, `uz-Cyrl`, `ru`, `kk`, `tr`, `en`, `de`, `fr`, `es`, `ar` (RTL), `fa` (RTL), `zh`, `ja`, `ko`, `hi`.

```js
import { addLocale, setLocale } from 'nexui';
addLocale('tg', { close: 'Пӯшидан', loading: 'Боргирӣ…' });   // yangi til qo'shish
setLocale('tg');
```

Tarjimalar oddiy JSON (`src/i18n/*.json` → `dist/i18n/`) — ularni istalgan backend yoki mobil ilovada ham ishlatish mumkin.
RTL: `<html dir="rtl">` — barcha komponentlar (drawer, dropdown, switch, tabs klaviaturasi, select o'qi) avtomatik moslashadi.

---

## Mavzular va o'z brendingiz

```html
<html data-nx-theme="light">   <!-- dark | auto -->
<section class="nx-theme-dark">…</section>   <!-- sahifa ichida alohida qorong'i blok -->
```

Har bir qiymat — CSS o'zgaruvchi, ularni to'g'ridan-to'g'ri o'zgartirish mumkin:

```css
:root { --nx-primary: #7c3aed; --nx-radius-md: 0.25rem; --nx-font-family-sans: "Inter", sans-serif; }
.my-btn { --nx-btn-bg: hotpink; }   /* bitta komponentni sozlash */
```

Yoki bitta rangdan to'liq palitra generatsiya qiling: `npx nexui build --primary "#7c3aed"` — 50–900 shkala, hover, dark-mode va WCAG AA kontrastga mos matn rangi avtomatik hisoblanadi.

---

## Boshqa platformalar va tillar

`dist/tokens/` da tayyor (yoki `npx nexui tokens -p flutter,swift -o ./design`):

| Platforma | Fayl | Qanday ishlatiladi |
|---|---|---|
| **Flutter** (Android, iOS, Web, Desktop) | `flutter/nexui_tokens.dart` | `MaterialApp(theme: NxTheme.light(), darkTheme: NxTheme.dark())`, `NxSpacing.s4`, `NxColors.primary500` |
| **SwiftUI** (iOS, macOS, watchOS) | `swift/NexUITokens.swift` | `.background(NxTheme.primary)` — light/dark avtomatik |
| **Jetpack Compose** / KMP | `android/compose/NexUITokens.kt` | `MaterialTheme(colorScheme = nxColorScheme(isSystemInDarkTheme()))` |
| **Android XML** | `android/res/values(-night)/` | `@color/nx_theme_primary`, `@dimen/nx_space_4` |
| **React Native / Expo** | `react-native/tokens.js` | `useNxTheme(useColorScheme()).c.primary` |
| **.NET MAUI / WPF / WinUI / Avalonia** | `dotnet/*.xaml`, `NexUITokens.cs` | `{StaticResource NxPrimaryBrush}`, `NxSpacing.S4` |
| **Python** (PyQt, PySide, Tkinter, Kivy, Flet) | `python/nexui_tokens.py` | `app.setStyleSheet(nx.qss(dark=True))` |
| **Go** (Fyne, Gio, Wails) | `go/nexui/tokens.go` | `nexui.LightPrimary`, `nexui.Space4` |
| **Rust** (egui, iced, Slint, Tauri) | `rust/nexui_tokens.rs` | `light::PRIMARY`, `spacing::S4` |
| **Java** (Swing, JavaFX, Vaadin) | `java/dev/nexui/NxTokens.java` | `NxTokens.Light.PRIMARY` |
| **PHP** (Laravel, Symfony, WordPress) | `php/nexui-tokens.php` | `$nx = require '…'; $nx['theme']['light']['primary']` |
| **Ruby** (Rails) | `ruby/nexui_tokens.rb` | `NexUI::LIGHT[:primary]` |
| **Tailwind CSS** | `tailwind/nexui.preset.cjs` | `presets: [require('nexui/tokens/tailwind/nexui.preset.cjs')]` |
| **Sass / Less** | `scss/_nexui-tokens.scss`, `less/` | `$nx-primary-500`, `@include nx-up(md) {}` |
| **JS / TS / JSON** | `js/tokens.mjs`, `.cjs`, `.d.ts`, `json/` | `import { tokens } from 'nexui/tokens'` |

Generatsiya qilingan Go, Rust, Java, Python, PHP, Ruby, XML kodlari test vaqtida haqiqiy kompilyator/interpretatorlarda tekshirilgan.

---

## CLI

```bash
npx nexui list                                   # modullar va platformalar
npx nexui init                                   # nexui.config.json yaratish
npx nexui build                                  # config bo'yicha yig'ish
npx nexui build -m button,card --prefix ui       # .ui-btn, --ui-primary
npx nexui build --no-js --no-minify -o public/ui
npx nexui tokens -p all -o ./design-tokens       # faqat tokenlar, barcha platformalar
```

---

## Loyiha tuzilmasi

```
tokens/tokens.json        ← dizayn tokenlari (yagona manba)
src/css/core/             ← tokens.css (generatsiya), reset.css, base.css
src/css/layout/           ← container.css, grid.css (generatsiya)
src/css/components/       ← har bir komponent alohida fayl
src/css/utilities/        ← utility klasslar (generatsiya)
src/js/                   ← ES modullar (core, i18n, theme, components/*)
src/i18n/*.json           ← tarjimalar
scripts/                  ← build tizimi (zero-dependency Node.js)
bin/nexui.mjs             ← CLI
dist/                     ← tayyor fayllar (CSS, JS, tokens, i18n)
docs/                     ← demo sahifa
examples/                 ← 15 ta framework/til misollari
test/                     ← unit + brauzer testlari
```

### Rivojlantirish

```bash
npm run build      # src/ generatsiya + dist/
npm test           # unit testlar (Node ≥ 18)
npm run test:e2e   # brauzer testlari (Playwright)
npm run docs       # demo: http://localhost:5173/docs/
```

Yangi komponent qo'shish: `src/css/components/<nom>.css` yarating (`@layer nx.components { … }`, faqat `--nx-*` o'zgaruvchilaridan foydalaning) va uni `scripts/lib/bundle.mjs` dagi `CSS_MODULES` ga qo'shing.
Yangi til: `src/i18n/<til>.json` yarating (`en.json` dagi barcha kalitlar bilan) va `npm run build`.

**Brauzerlar:** Chrome/Edge 111+, Firefox 128+, Safari 16.4+ (CSS `@layer`, `@property`, `color-mix`, logical properties).

## Litsenziya
MIT © Abbosjon Siddikov
