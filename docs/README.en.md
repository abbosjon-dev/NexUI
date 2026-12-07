# ⬢ NexUI

**One design system for every language and platform.**
A Bootstrap-style CSS framework plus design code that is generated automatically from one source of design tokens for **16 platforms and languages**. It covers web, mobile and desktop, has no dependencies, and you take only the parts you need.

🇺🇿 [Oʻzbekcha README](../README.md)

- **CSS framework:** 15 component modules, a 12-column grid and about 2,000 responsive utility classes. Uses `@layer`, so your own CSS always wins.
- **i18n:** 15 locales (Uzbek Latin and Cyrillic, Russian, Kazakh, Turkish, Arabic, Persian, Chinese and more). Full **RTL** support through logical properties.
- **Themes:** light, dark, or auto (follows the OS). The choice is saved.
- **Tokens for other platforms:** Flutter, SwiftUI, Jetpack Compose, Android XML, React Native, .NET (C# and XAML for MAUI, WPF, WinUI, Avalonia), Python (Qt QSS), Go, Rust, Java, PHP, Ruby, Tailwind, SCSS, Less, JS/TS and JSON.
- **Accessibility:** WCAG AA text contrast (checked in tests), focus trapping, keyboard navigation and ARIA.
- **Size:** about 20 KB gzip for all the CSS and 10 KB gzip for the JS. Just the button with its tokens is about 3.5 KB.

## Quick start

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/abbosjon-dev/NexUI@main/dist/css/nexui.min.css">
<button class="nx-btn nx-btn-primary" onclick="NexUI.toast.success('Hello!')">Click</button>
<script src="https://cdn.jsdelivr.net/gh/abbosjon-dev/NexUI@main/dist/js/nexui.min.js"></script>
```

```bash
npm i github:abbosjon-dev/NexUI
```
```js
import 'nexui/css';
import { init, toast, Modal, setLocale, setTheme } from 'nexui';
init({ locale: 'en' });
```

## Take only what you need

```bash
npx nexui list                                                    # modules and platforms
npx nexui build -m button,card,grid,utilities/spacing --primary "#7c3aed" --prefix ui --locales en,uz
npx nexui tokens -p flutter,swift,android -o ./design             # tokens only
npx nexui init                                                    # nexui.config.json
```

Each module is also shipped on its own in `dist/css/modules/`. Load it after `dist/css/nexui-core.css`.

## Architecture

`tokens/tokens.json` is the single source of truth. `scripts/build.mjs` reads it and generates the following:
- CSS custom properties (light and dark), the grid and the utilities in `src/`
- the bundles in `dist/css` and `dist/js` (IIFE and ESM, with TypeScript types)
- the token files for each platform in `dist/tokens/`
- the locale JSON files in `dist/i18n/`

Role colors (`primary`, `on-primary`, `primary-hover`, `primary-subtle`...) are derived for both themes. The build picks the first shade whose text color reaches 4.5:1 contrast.

## Docs

See the Uzbek README for the full component and utility reference. The class names and code samples are the same in both languages. A live demo is in `docs/index.html` (`npm run docs`), and framework samples are in `examples/`.

MIT © Abbosjon Siddikov
