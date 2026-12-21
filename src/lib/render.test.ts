import { describe, expect, it } from 'vitest';
import {
  buildBridgeJs,
  buildExportPage,
  buildNotFoundPage,
  buildPageParts,
  buildPreviewDocument,
  findPageBySlug,
  pageFileName,
  pageHref,
  resolveLink,
} from './render';
import { buildFontFaceCss, buildSiteCss } from './siteCss';
import { instantiateTemplate } from './templates';

const project = instantiateTemplate('northstar');
const home = project.pages[0];
const second = project.pages[1];

function styleTag(html: string, attr: string): string {
  const match = html.match(new RegExp(`<style ${attr}>([\\s\\S]*?)</style>`));
  return match ? match[1] : '';
}

describe('links & page files', () => {
  it('maps pages to index.html and slug.html files', () => {
    expect(pageFileName(project, home)).toBe('index.html');
    expect(pageFileName(project, second)).toBe(`${second.slug}.html`);
    expect(pageHref(project, home, 'export')).toBe('index.html');
    expect(pageHref(project, second, 'export')).toBe(`${second.slug}.html`);
    expect(pageHref(project, second, 'preview')).toBe(`#page-${second.slug}`);
  });

  it('resolves page links for preview and export differently', () => {
    const preview = resolveLink(`page:${second.slug}`, project, 'preview');
    expect(preview.kind).toBe('page');
    expect(preview.missing).toBe(false);
    expect(preview.attrs).toContain(`data-nx-page="${second.slug}"`);
    expect(preview.href).toBe(`#page-${second.slug}`);

    const exported = resolveLink(`page:${second.slug}`, project, 'export');
    expect(exported.href).toBe(`${second.slug}.html`);
    expect(exported.attrs).toBe('');
  });

  it('treats home as an alias for the first page', () => {
    expect(findPageBySlug(project, 'home')?.id).toBe(home.id);
    expect(findPageBySlug(project, second.slug)?.id).toBe(second.id);
    expect(findPageBySlug(project, 'does-not-exist')).toBeNull();
  });

  it('classifies placeholders, missing pages, anchors, external, email and phone links', () => {
    expect(resolveLink('', project, 'preview')).toMatchObject({ kind: 'placeholder', placeholder: true, href: '#' });
    expect(resolveLink('#', project, 'preview')).toMatchObject({ kind: 'placeholder', href: '#' });
    expect(resolveLink('page:missing', project, 'preview')).toMatchObject({ kind: 'missing', missing: true });
    expect(resolveLink('#section', project, 'preview')).toMatchObject({ kind: 'anchor', href: '#section' });
    const external = resolveLink('www.example.com', project, 'preview');
    expect(external).toMatchObject({ kind: 'external', href: 'https://www.example.com', external: true });
    expect(external.attrs).toContain('target="_blank"');
    expect(resolveLink('mailto:hi@example.com', project, 'preview')).toMatchObject({ kind: 'email' });
    expect(resolveLink('tel:+1 555 0100', project, 'preview')).toMatchObject({ kind: 'phone', href: 'tel:+15550100' });
    expect(resolveLink('not a link', project, 'preview')).toMatchObject({ kind: 'missing', missing: true });
  });
});

describe('preview documents', () => {
  it('builds an editable editor document with fonts kept in a separate style tag', () => {
    const html = buildPreviewDocument(project, home, { editable: true, bridgeMode: 'editor', reveal: false });
    const fonts = styleTag(html, 'data-nx-fonts');
    const theme = styleTag(html, 'data-nx-theme');
    expect(fonts).toContain('@font-face');
    expect(fonts).toContain('Plus Jakarta Sans');
    expect(theme).not.toContain('@font-face');
    expect(theme).toContain('--nx-primary:');
    expect(html).toContain('data-nx-edit="title"');
    expect(html).toContain("type:'inline-edit'");
    expect(html).toContain("data.type==='patch'");
    expect(html.split('<script')[0]).not.toContain('data-nx-selected');
  });

  it('builds a script-free thumbnail document when bridgeMode is none', () => {
    const html = buildPreviewDocument(project, home, { bridgeMode: 'none', reveal: false });
    expect(html).not.toContain('<script');
    expect(html).not.toContain('data-nx-edit');
    expect(html).toContain('data-nx-block');
    expect(styleTag(html, 'data-nx-fonts')).toContain('@font-face');
  });

  it('includes the site runtime and preview bridge in live previews', () => {
    const html = buildPreviewDocument(project, home, { bridgeMode: 'preview', reveal: true });
    expect(html).toContain("send({type:'navigate'");
    expect(html).toContain("type:'escape'");
    expect(html).toContain('nx-reveal');
    expect(html).not.toContain('data-nx-edit="title"');
    expect(html).toContain('<title>');
  });

  it('splits page parts for live patching without duplicating font data', () => {
    const parts = buildPageParts(project, home);
    expect(parts.fonts).toContain('@font-face');
    expect(parts.css).not.toContain('@font-face');
    expect(parts.css).toContain('--nx-primary:');
    expect(parts.title.length).toBeGreaterThan(0);
    expect(parts.header).toContain('nx-header');
    expect(parts.footer).toContain('nx-footer');
    expect(parts.main).toContain(`data-nx-block="${home.blocks[0].id}"`);
    expect(parts.main).not.toContain('data-nx-selected');
  });
});

describe('static export documents', () => {
  it('links external stylesheet and script in exported pages', () => {
    const html = buildExportPage(project, home);
    expect(html).toContain('<link rel="stylesheet" href="assets/styles.css" />');
    expect(html).toContain('<script src="assets/site.js" defer></script>');
    expect(html).not.toContain('data-nx-edit');
    expect(html).toContain('href="index.html"');
    expect(html).toContain(`href="${second.slug}.html"`);
    expect(html).not.toContain('data-nx-page');
  });

  it('uses relative bundled font paths in exported CSS', () => {
    const css = buildSiteCss(project.theme, 'export');
    expect(css).toContain('@font-face');
    expect(css).toContain('url("../fonts/');
    expect(css).not.toContain('data:font');
    expect(buildFontFaceCss(project.theme, 'export')).toContain('../fonts/');
    expect(buildSiteCss(project.theme, 'export', { fonts: false })).not.toContain('@font-face');
  });

  it('writes a helpful 404 page', () => {
    const html = buildNotFoundPage(project);
    expect(html).toContain('noindex');
    expect(html).toContain('href="index.html"');
    expect(html).toContain(project.settings.brandName);
  });

  it('keeps bridge scripts small and mode-specific', () => {
    const editor = buildBridgeJs('editor');
    const preview = buildBridgeJs('preview');
    expect(editor).toContain('contenteditable');
    expect(editor).toContain("data.type==='scroll-to'");
    expect(editor).toContain("type:'escape'");
    expect(preview).toContain("type:'navigate'");
    expect(preview).not.toContain('contenteditable');
  });
});
