# slate-ui-kit

[![CI](https://github.com/Smartkamel/slate-ui-kit/actions/workflows/ci.yml/badge.svg)](https://github.com/Smartkamel/slate-ui-kit/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

Zero dependency developer dashboard and documentation UI kit built with a three layer CSS design token architecture (`primitive -> semantic -> component`) and accessible vanilla JavaScript.

No bundler, no npm install, no external CDN requests. Drop 3 files (`5.2 KB` total gzipped) into any HTML page, static site, or web app.

Live demo: [smartkamel.github.io/slate-ui-kit](https://smartkamel.github.io/slate-ui-kit/)

![Slate UI Kit interactive demo](assets/slate-demo.gif)

| Dark Theme | Light Theme |
| :---: | :---: |
| ![Dark theme preview](assets/preview-dark.png) | ![Light theme preview](assets/preview-light.png) |

## Bundle Footprint

| File | Raw | Gzipped |
| --- | ---: | ---: |
| `src/slate-tokens.css` | 2.75 KB | 1.00 KB |
| `src/slate-components.css` | 7.39 KB | 1.84 KB |
| `src/slate-components.js` | 9.21 KB | 2.36 KB |
| **Total** | **19.34 KB** | **5.21 KB** |

## What Is Included

* **Three layer design tokens (`src/slate-tokens.css`):** Full dark and light theme variables (`[data-theme="light"]`), spacing scale, radius scale, typography, and semantic status tokens.
* **Component styles (`src/slate-components.css`):** Sticky navbar, KPI metric cards, badges, callout alerts, tabs, sortable data tables, code blocks with copy button, progress bars, modal dialogs, command palette, and toast stack.
* **Accessible interactions (`src/slate-components.js`):** Theme switcher with `localStorage` persistence, `Ctrl+K` / `Cmd+K` command palette with keyboard navigation, arrow key tabs, live table filtering and sorting, clipboard copy, modal Escape dismissal, and programmatic `SlateUI.toast(...)`.
* **Live showcase (`index.html`):** Open directly in any browser to test every component.

## Download and Use

Download `slate-ui-kit-v0.1.0.zip` from [GitHub Releases](https://github.com/Smartkamel/slate-ui-kit/releases/latest), or clone the repository:

```bash
git clone https://github.com/Smartkamel/slate-ui-kit.git
```

Include the three files in your HTML:

```html
<link rel="stylesheet" href="./src/slate-tokens.css" />
<link rel="stylesheet" href="./src/slate-components.css" />
<script src="./src/slate-components.js" defer></script>
```

Trigger a toast notification from JavaScript:

```js
SlateUI.toast("Deployment complete", "All checks passed.", "ok");
```

## Validation

```bash
node --check src/slate-components.js
pytest -v
```

## License

MIT
