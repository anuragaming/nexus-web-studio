import { strToU8, zipSync, type Zippable } from 'fflate';
import { buildExportPage, buildNotFoundPage, pageFileName } from './render';
import { SITE_JS } from './siteJs';
import { buildSiteCss, normalizeTheme } from './siteCss';
import { FONTS, type FontDef } from './theme';
import type { FontKey, Project } from './types';
import { slugify } from './utils';

export type ExportFileKind = 'page' | 'style' | 'script' | 'font' | 'doc' | 'other';

export interface ExportFile {
  path: string;
  bytes: number;
  kind: ExportFileKind;
}

export interface ExportResult {
  blob: Blob;
  name: string;
  files: ExportFile[];
  totalBytes: number;
  missingFonts: string[];
}

export type FontLoader = (font: FontDef) => Promise<Uint8Array | null>;

/** Fetch a bundled font from the app's own origin (works in dev and on Pages). */
export function defaultFontLoader(font: FontDef): Promise<Uint8Array | null> {
  try {
    const base = typeof document !== 'undefined' ? document.baseURI : undefined;
    const url = new URL(font.url, base).href;
    return fetch(url)
      .then(async (response) => {
        if (!response.ok) return null;
        return new Uint8Array(await response.arrayBuffer());
      })
      .catch(() => null);
  } catch {
    return Promise.resolve(null);
  }
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function stripFontFaces(css: string, families: string[]): string {
  let output = css;
  for (const family of families) {
    const re = new RegExp(`@font-face\\{font-family:"${escapeRegExp(family)}"[^\\n]*\\}\\n?`, 'g');
    output = output.replace(re, '');
  }
  return output;
}

function readme(project: Project, pages: { name: string; file: string }[], fonts: string[]): string {
  const name = project.settings.brandName.trim() || project.name || 'My website';
  const lines: string[] = [
    `# ${name}`,
    '',
    project.description.trim() || 'A static website exported from NEXUS Web Studio.',
    '',
    `Exported on ${new Date().toISOString().slice(0, 10)} with NEXUS Web Studio.`,
    '',
    '## Pages',
    '',
    ...pages.map((p) => `- \`${p.file}\` — ${p.name}`),
    '- `404.html` — friendly not-found page',
    '',
    '## What is in this folder',
    '',
    '- `index.html` and one `.html` file per page, with meta titles, descriptions and Open Graph tags',
    '- `assets/styles.css` — the complete responsive design system and theme tokens',
    '- `assets/site.js` — mobile navigation, scroll reveals and contact form handling',
    fonts.length ? `- \`fonts/\` — bundled web fonts (${fonts.join(', ')}) with open-source licences` : '- Fonts fall back to system stacks (no bundled font files)',
    '- `.nojekyll` — keeps GitHub Pages from ignoring files and folders that start with an underscore',
    '',
    '## Preview locally',
    '',
    'Open `index.html` directly in a browser, or serve the folder with any static file server:',
    '',
    '```bash',
    'python3 -m http.server 8080',
    '# then open http://localhost:8080',
    '```',
    '',
    '## Publish it for free',
    '',
    'Upload this folder to any static host — GitHub Pages, Cloudflare Pages, Netlify Drop or an existing web server. There is no build step and no runtime dependency.',
    '',
    '## Contact forms',
    '',
    'Contact blocks use either the email address or the form endpoint configured in the studio. With an email address, submitting the form opens the visitor’s mail app with a pre-filled message. With an endpoint (for example a free Formspree form URL), submissions are sent as a POST request.',
    '',
    '## Editing',
    '',
    'Keep the original project in NEXUS Web Studio (or its JSON backup) to make further changes and export again.',
    '',
  ];
  return lines.join('\n');
}

export interface BuildEntriesResult {
  entries: { path: string; data: Uint8Array; compress: boolean; kind: ExportFileKind }[];
  missingFonts: string[];
}

/** Build the raw files (path + bytes) for a static site export. */
export async function buildExportEntries(project: Project, loadFont: FontLoader = defaultFontLoader): Promise<BuildEntriesResult> {
  const entries: BuildEntriesResult['entries'] = [];
  const missingFonts: string[] = [];
  const theme = normalizeTheme(project.theme);
  const fontKeys = Array.from(new Set<FontKey>([theme.headingFont, theme.bodyFont]));

  const fontResults = await Promise.all(
    fontKeys.map(async (key) => {
      const font = FONTS[key];
      let data: Uint8Array | null = null;
      try {
        data = await loadFont(font);
      } catch {
        data = null;
      }
      return { font, data };
    }),
  );

  const embeddedFamilies: string[] = [];
  for (const { font, data } of fontResults) {
    if (data && data.length > 0) {
      entries.push({ path: `fonts/${font.file}`, data, compress: false, kind: 'font' });
      embeddedFamilies.push(font.family);
    } else {
      missingFonts.push(font.label);
    }
  }

  let css = buildSiteCss(theme, 'export');
  const missingFamilies = fontResults.filter((r) => !r.data || r.data.length === 0).map((r) => r.font.family);
  if (missingFamilies.length) css = stripFontFaces(css, missingFamilies);

  entries.push({ path: 'assets/styles.css', data: strToU8(css), compress: true, kind: 'style' });
  entries.push({ path: 'assets/site.js', data: strToU8(SITE_JS), compress: true, kind: 'script' });

  const usedFiles = new Set<string>(['404.html']);
  const pageList: { name: string; file: string }[] = [];
  for (const page of project.pages) {
    let file = pageFileName(project, page);
    if (usedFiles.has(file)) {
      const stem = file.replace(/\.html$/, '');
      let i = 2;
      while (usedFiles.has(`${stem}-${i}.html`)) i += 1;
      file = `${stem}-${i}.html`;
    }
    usedFiles.add(file);
    pageList.push({ name: page.name, file });
    entries.push({ path: file, data: strToU8(buildExportPage(project, page)), compress: true, kind: 'page' });
  }

  entries.push({ path: '404.html', data: strToU8(buildNotFoundPage(project)), compress: true, kind: 'page' });
  entries.push({ path: '.nojekyll', data: new Uint8Array(0), compress: true, kind: 'other' });
  entries.push({
    path: 'README.md',
    data: strToU8(readme(project, pageList, embeddedFamilies)),
    compress: true,
    kind: 'doc',
  });

  return { entries, missingFonts };
}

/** Package a project as a ready-to-publish static site ZIP. */
export async function exportSite(project: Project, loadFont: FontLoader = defaultFontLoader): Promise<ExportResult> {
  const { entries, missingFonts } = await buildExportEntries(project, loadFont);
  const zippable: Zippable = {};
  const files: ExportFile[] = [];
  for (const entry of entries) {
    zippable[entry.path] = entry.compress ? [entry.data, { level: 6 }] : [entry.data, { level: 0 }];
    files.push({ path: entry.path, bytes: entry.data.length, kind: entry.kind });
  }
  const zipped = zipSync(zippable, { level: 6 });
  const blob = new Blob([zipped as unknown as BlobPart], { type: 'application/zip' });
  const name = `${slugify(project.name || 'website')}-site.zip`;
  const order: Record<ExportFileKind, number> = { page: 0, style: 1, script: 2, font: 3, doc: 4, other: 5 };
  files.sort((a, b) => order[a.kind] - order[b.kind] || a.path.localeCompare(b.path));
  return { blob, name, files, totalBytes: zipped.length, missingFonts };
}

/** Serialise a single project for backup / re-import. */
export function projectBackupJson(project: Project): string {
  return JSON.stringify(
    {
      format: 'nexus-web-studio',
      version: 1,
      exportedAt: new Date().toISOString(),
      project,
    },
    null,
    2,
  );
}

/** Trigger a browser download for a Blob. */
export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.rel = 'noopener';
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

/** Export a project as a pretty-printed JSON backup file. */
export function downloadProjectBackup(project: Project): void {
  const blob = new Blob([projectBackupJson(project)], { type: 'application/json' });
  downloadBlob(blob, `${slugify(project.name || 'project')}.nexus.json`);
}
