# NEXUS Web Studio

**A local-first visual website builder that runs entirely in your browser.** Design responsive multi-page sites on a live canvas, edit content inline, customise themes, audit quality, and export a production-ready static site as a ZIP — with no account, no server and no build step for your finished site.

Everything is stored in your browser's `localStorage`; nothing is uploaded anywhere. Built with React 19, TypeScript, Vite and a small handcrafted CSS design system. Open-source and free to use.

**Live app:** <https://anuragaming.github.io/nexus-web-studio/> — works in any modern browser, no install required.

![NEXUS Web Studio dashboard](docs/screenshot-dashboard.png)

![NEXUS Web Studio editor with live canvas, block library and inspector](docs/screenshot-studio.png)

## Highlights

- **Visual studio** — live responsive canvas (desktop 1280px, tablet 834px, mobile 390px), block selection from the canvas, and double-click inline text editing.
- **15 block types** — Hero, Features, Split feature, Stats band, Gallery, Pricing, Testimonials, FAQ, Call to action, Contact (working form), Team, Logo cloud, Rich text, Image and Spacer, each with schema-driven fields and per-block style overrides (background, spacing, width, alignment, corner radius, hide-on-device).
- **Multi-page sites** — up to 40 pages with clean slugs, per-page SEO title/description, page duplication and reordering, and automatic navigation generated from your pages.
- **Theme system** — 7 curated presets plus custom colour tokens, 4 bundled open-source variable fonts (Plus Jakarta Sans, Fraunces, Space Grotesk, JetBrains Mono), radius control, and an automatic contrast-safe colour derivation.
- **Image library** — 15 built-in SVG illustrations, any image URL, or upload your own (resized to 1600px and compressed in-browser).
- **Real site audit** — checks contrast ratios, SEO metadata, broken links, missing alt text, empty sections, heading structure and more, with a 0–100 score and jump-to-block fixes.
- **Export a static site** — one click produces a ZIP with `index.html`, one `.html` per page, `assets/styles.css`, `assets/site.js`, bundled `fonts/*.woff2`, `404.html`, `.nojekyll` and a README — ready for GitHub Pages, Cloudflare Pages, Netlify Drop or any static host.
- **Share links** — the whole project is compressed and packed into the URL hash (`#share=…`). Recipients see a working live preview (navigation and forms included) and can save a copy into their own browser to keep editing.
- **Backups** — export/import JSON backups (single project or all projects), duplicate and delete projects, automatic save with cross-tab sync, undo/redo history, and recovery if stored data is ever corrupted.
- **Keyboard-first & accessible** — undo/redo, duplicate/delete, save, inline-edit shortcuts, focus-trapped modals, ARIA labels, reduced-motion support and a shortcuts cheat sheet (`?`). Exported sites include a skip-to-content link and reduced-motion-aware animations.
- **Works on phones and tablets** — the studio collapses into slide-over Build/Design drawers at ≤1180px and the dashboard, modals and preview overlay adapt down to 390px.

## Templates

Five complete, audit-clean starter sites, each with three pages (Home, a content page and Contact):

| Template | Category | Mood |
| --- | --- | --- |
| **Northstar** | SaaS & Tech | Midnight indigo with lime accents, pricing, FAQ and customer stories |
| **Aurelia Studio** | Architecture | Warm ivory editorial portfolio with gallery, team and enquiry pages |
| **Bloom** | Agency & Creative | Bold coral and yellow agency site with services, case studies and a project brief form |
| **Ember & Oak** | Food & Hospitality | Forest-green café and bakery site with menu, story, gallery and booking enquiry |
| **Lumen** | Personal & Portfolio | Crisp porcelain-blue product designer portfolio with case studies and process |

You can also start from a blank site (a single Hero block) and build from scratch.

## Quick start

Requirements: Node.js 20+ and [pnpm](https://pnpm.io).

```bash
pnpm install
pnpm dev        # start the dev server on http://localhost:5173
pnpm build      # type-check and build the production bundle into dist/
pnpm preview    # serve the production build locally
```

### Tests

```bash
pnpm test       # 50 unit tests (Vitest + happy-dom) across 7 files
pnpm typecheck  # TypeScript project check
pnpm e2e        # optional browser smoke suite (Playwright + Chromium)
```

Unit tests cover templates (including a 100/100 audit invariant for every template), static rendering, link resolution, export ZIP packaging, share-link encoding/decoding, storage normalisation/recovery/imports and studio store actions (blocks, pages, themes, undo/redo, project management).

The optional end-to-end suite drives the built app in Chromium: studio editing, inline editing, layers, pages, themes, audit, device switching, preview overlay navigation and forms, ZIP export, share links, JSON backup/import, all five templates, dashboard actions, keyboard shortcuts and a 390×844 mobile pass. To run it:

```bash
pnpm build
pnpm preview --port 4173 --strictPort   # in one terminal
pnpm e2e                                 # in another terminal
```

Environment variables: `E2E_BASE_URL` (default `http://localhost:4173/`), `CHROMIUM_PATH` (use a specific Chromium/Chrome binary; otherwise Playwright's default browser is used) and `E2E_SHOTS` (output folder for screenshots and downloads, default `e2e-screenshots/`). Run `pnpm exec playwright install chromium` once if you don't already have a browser installed.

## Exporting and publishing

**Export → Download site ZIP** gives you a self-contained static website. Upload the unzipped folder to any static host:

- **GitHub Pages** — push the folder to a repository, then enable Pages (or use the included `.nojekyll` file and GitHub Actions workflow).
- **Cloudflare Pages / Netlify Drop / Vercel** — drag and drop the unzipped folder.
- **Any web server or shared host** — upload via FTP/SFTP; no server-side runtime is required.

The exported site includes a mobile navigation menu, scroll-reveal animations, and a contact form that validates input and opens the visitor's email app with a pre-filled message (or posts to an optional endpoint if you configure one in the Contact block). Replace the placeholder contact details and images with your own before publishing.

### Share links

**Share** creates a self-contained preview URL. The project JSON is compressed with the browser's native `CompressionStream` (falling back to uncompressed JSON where unavailable) and base64url-encoded after `#share=`. Because uploaded images are embedded, links containing large images can become very long — prefer a ZIP export for permanent publishing, or use image URLs/built-in assets when sharing links. Nothing is uploaded; the link itself carries the data, so only share it with people you trust.

## Privacy and data

- **Local-first:** projects live in `localStorage` under the key `nexus-web-studio:v1`. There is no backend, no account and no telemetry.
- **No third-party requests:** fonts, icons and illustrations are bundled with the app. External URLs only load if you explicitly add an external image URL to a block.
- **Resilience:** saves are debounced and flushed when the tab is hidden. If stored JSON is ever corrupted, the app keeps a backup copy (`nexus-web-studio:v1:recovered:*`) and recovers gracefully. Quota errors are surfaced with clear guidance.
- **Portability:** use **Download JSON backup** / **Import backup** to move projects between browsers and devices.
- **Multi-tab:** changes made in one tab are synchronised to other open tabs on the same origin.

## Project structure

```
├─ .github/workflows/deploy.yml   # test, build and deploy dist/ to GitHub Pages
├─ public/.nojekyll               # ensures Pages serves all asset paths
├─ scripts/e2e.mjs                # optional Playwright smoke suite
├─ src/
│  ├─ components/                 # dashboard, studio, inspector, panels, modals, preview frames
│  ├─ lib/
│  │  ├─ types.ts                 # Project / Page / Block / Theme / Settings types
│  │  ├─ blocks.ts                # 15 block definitions with schema-driven fields & defaults
│  │  ├─ templates.ts             # 5 starter templates (3 pages each) + blank project
│  │  ├─ theme.ts                 # presets, bundled fonts, colour derivation
│  │  ├─ assets.ts                # 15 built-in SVG illustrations
│  │  ├─ render.ts                # block → HTML rendering, preview documents, bridge script
│  │  ├─ siteCss.ts / siteJs.ts   # exported site stylesheet and runtime
│  │  ├─ export.ts                # static site packaging (fflate) and JSON backups
│  │  ├─ share.ts                 # compressed share-link codec
│  │  ├─ storage.ts               # localStorage persistence, normalisation, imports
│  │  ├─ audit.ts                 # contrast, SEO, links, accessibility and content checks
│  │  ├─ store.ts                 # app state, actions, routing, undo/redo, cross-tab sync
│  │  └─ *.test.ts                # Vitest unit tests
│  └─ styles/                     # handcrafted CSS design system and responsive rules
├─ index.html
├─ vite.config.ts
└─ package.json
```

## How it works

- **Single source of truth:** a tiny custom store (`src/lib/store.ts`) holds projects, route (hash-based), selection, undo/redo stacks, preview/modal state and toasts. UI components subscribe via `useAppState()`.
- **Live canvas:** the editor renders the page to a complete HTML document inside a sandboxed `about:srcdoc` iframe. A small bridge script inside the iframe handles block selection, inline `contenteditable` editing, scroll-to requests, toasts and Escape, while the parent sends compact JSON patches over `postMessage` so typing in the inspector updates the canvas instantly. Fonts are inlined as data URLs so they render inside the opaque-origin sandbox, and are cached separately from theme patches.
- **Same renderer everywhere:** the editor canvas, full-screen preview, template previews, shared previews and static export all use the same block renderers (`render.ts`) and CSS generator (`siteCss.ts`), so what you see is what you export.
- **Safe imports:** imported JSON and share links are normalised and validated (IDs re-keyed, unknown blocks dropped, colours/fonts/limits clamped, HTML escaped) before touching state.
- **Deployment:** `.github/workflows/deploy.yml` installs dependencies with pnpm, runs the unit tests and production build, and publishes `dist/` to GitHub Pages on every push to `main`. Vite's `base: './'` keeps all asset paths relative, so the build also works from any sub-path.

## Browser support

Current versions of Chrome, Edge, Firefox and Safari. Share-link compression uses `CompressionStream`/`DecompressionStream` when available and falls back to plain base64url JSON otherwise. Clipboard copy has a fallback for browsers without the async Clipboard API.

## Limits

- Up to 40 pages per project and 150 blocks per page.
- Uploaded images are resized to a maximum dimension of 1600px and re-encoded (WebP/JPEG) before being stored.
- `localStorage` is typically limited to ~5 MB per origin; use JSON backups and remove large uploads if you hit the limit. Large embedded images also make share links very long.

## License

MIT — see [LICENSE](./LICENSE).
