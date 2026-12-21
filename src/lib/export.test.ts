import { unzipSync } from 'fflate';
import { describe, expect, it } from 'vitest';
import { buildExportEntries, exportSite, projectBackupJson } from './export';
import { instantiateTemplate } from './templates';

const project = instantiateTemplate('bloom');
const fakeFont = async () => new Uint8Array([119, 79, 70, 50, 1, 2, 3, 4]);
const noFont = async () => null;

describe('static site export', () => {
  it('packages pages, assets, fonts and docs into a ZIP', async () => {
    const result = await exportSite(project, fakeFont);
    expect(result.name).toBe('bloom-site.zip');
    expect(result.missingFonts).toEqual([]);
    expect(result.files.map((f) => f.path)).toEqual(
      expect.arrayContaining(['index.html', 'assets/styles.css', 'assets/site.js', '404.html', '.nojekyll', 'README.md']),
    );
    const paths = result.files.map((f) => f.path);
    expect(paths.filter((p) => p.startsWith('fonts/')).length).toBe(2);
    expect(paths.filter((p) => p.endsWith('.html')).length).toBe(project.pages.length + 1);
    expect(result.totalBytes).toBeGreaterThan(1000);

    const bytes = new Uint8Array(await result.blob.arrayBuffer());
    const files = unzipSync(bytes);
    expect(files['index.html']).toBeTruthy();
    expect(files['assets/styles.css']).toBeTruthy();
    expect(files['assets/site.js']).toBeTruthy();
    expect(files['404.html']).toBeTruthy();
    expect(files['README.md']).toBeTruthy();
    expect(files['.nojekyll']).toBeTruthy();
    expect(files['fonts/plus-jakarta-sans.woff2']).toBeTruthy();

    const index = new TextDecoder().decode(files['index.html']);
    const css = new TextDecoder().decode(files['assets/styles.css']);
    const js = new TextDecoder().decode(files['assets/site.js']);
    const readme = new TextDecoder().decode(files['README.md']);
    expect(index).toContain('assets/styles.css');
    expect(index).toContain('assets/site.js');
    expect(index).not.toContain('@font-face');
    expect(css).toContain('@font-face');
    expect(css).toContain('../fonts/plus-jakarta-sans.woff2');
    expect(js).toContain('nx-nav-toggle');
    expect(readme).toContain('Bloom');
    expect(readme).toContain('Plus Jakarta Sans');

    for (const page of project.pages) {
      const name = page.id === project.pages[0].id ? 'index.html' : `${page.slug}.html`;
      expect(files[name], name).toBeTruthy();
    }
  });

  it('omits @font-face rules and reports fonts when the loader fails', async () => {
    const { entries, missingFonts } = await buildExportEntries(project, noFont);
    expect(missingFonts.length).toBe(2);
    expect(entries.some((e) => e.path.startsWith('fonts/'))).toBe(false);
    const css = new TextDecoder().decode(entries.find((e) => e.path === 'assets/styles.css')!.data);
    expect(css).not.toContain('@font-face');
    expect(css).toContain('--nx-primary:');
  });

  it('handles duplicate page slugs safely in file names', async () => {
    const duplicate = instantiateTemplate('lumen');
    duplicate.pages[2].slug = duplicate.pages[1].slug;
    const { entries } = await buildExportEntries(duplicate, fakeFont);
    const htmlFiles = entries.map((e) => e.path).filter((p) => p.endsWith('.html'));
    expect(new Set(htmlFiles).size).toBe(htmlFiles.length);
    expect(htmlFiles).toContain(`${duplicate.pages[1].slug}-2.html`);
  });

  it('serialises JSON backups that can be re-imported', () => {
    const raw = projectBackupJson(project);
    const parsed = JSON.parse(raw);
    expect(parsed.format).toBe('nexus-web-studio');
    expect(parsed.version).toBe(1);
    expect(parsed.project.id).toBe(project.id);
    expect(parsed.project.pages.length).toBe(project.pages.length);
  });
});
