import { describe, expect, it, vi } from 'vitest';
import { buildShareUrl, decodeShare, encodeShare, readShareToken } from './share';
import { instantiateTemplate } from './templates';

function toBase64Url(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

describe('share links', () => {
  it('round-trips a project through a compressed token', async () => {
    const project = instantiateTemplate('bloom');
    const token = await encodeShare(project);
    expect(token.length).toBeGreaterThan(20);
    expect(token).toMatch(/^[zj]\.[A-Za-z0-9_-]+$/);
    const decoded = await decodeShare(token);
    expect(decoded.id).toBe(project.id);
    expect(decoded.name).toBe(project.name);
    expect(decoded.pages.length).toBe(project.pages.length);
    expect(decoded.pages[0].blocks.map((b) => b.id)).toEqual(project.pages[0].blocks.map((b) => b.id));
    expect(decoded.theme.colors).toEqual(project.theme.colors);
    expect(decoded.settings).toEqual(project.settings);
  });

  it('decodes raw JSON tokens and wrapped payloads', async () => {
    const project = instantiateTemplate('lumen');
    const json = JSON.stringify(project);
    const raw = 'j.' + toBase64Url(json);
    const decoded = await decodeShare(raw);
    expect(decoded.name).toBe(project.name);

    const wrapped = JSON.stringify({ format: 'nexus-web-studio', version: 1, project });
    const legacy = toBase64Url(wrapped);
    const fromLegacy = await decodeShare(legacy);
    expect(fromLegacy.pages.length).toBe(3);
  });

  it('rejects damaged, empty or non-project tokens with friendly errors', async () => {
    await expect(decodeShare('')).rejects.toThrow(/empty/i);
    await expect(decodeShare('z.@@@not-base64@@@')).rejects.toThrow(/damaged or incomplete/i);
    const notProject = 'j.' + toBase64Url(JSON.stringify({ hello: 'world' }));
    await expect(decodeShare(notProject)).rejects.toThrow(/damaged or incomplete/i);
  });

  it('normalises hostile or partial project payloads during decode', async () => {
    const project = instantiateTemplate('northstar');
    const mangled = {
      ...project,
      name: '  Trimmed  ',
      theme: { ...project.theme, colors: { ...project.theme.colors, primary: 'not-a-colour' } },
      pages: project.pages.map((p) => ({ ...p, blocks: p.blocks.slice(0, 1) })),
    };
    const token = 'j.' + toBase64Url(JSON.stringify(mangled));
    const decoded = await decodeShare(token);
    expect(decoded.name).toBe('Trimmed');
    expect(decoded.theme.colors.primary).toMatch(/^#[0-9a-f]{6}$/i);
    expect(decoded.pages.every((p) => p.blocks.length === 1)).toBe(true);
  });

  it('builds a full URL from the current page and reads the token back', async () => {
    vi.stubGlobal('window', { location: { origin: 'https://studio.example', pathname: '/nexus/', search: '?v=2' } });
    try {
      const project = instantiateTemplate('ember-oak');
      const link = await buildShareUrl(project);
      expect(link.url.startsWith('https://studio.example/nexus/?v=2#share=')).toBe(true);
      expect(link.compressed).toBe(true);
      expect(link.bytes).toBe(link.token.length);
      const token = readShareToken(new URL(link.url).hash);
      expect(token).toBe(link.token);
      const decoded = await decodeShare(token!);
      expect(decoded.name).toBe(project.name);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('reads tokens only from the share hash prefix', () => {
    expect(readShareToken('#share=abc')).toBe('abc');
    expect(readShareToken('#share=  abc  ')).toBe('abc');
    expect(readShareToken('#share=')).toBeNull();
    expect(readShareToken('#/studio/prj_1')).toBeNull();
    expect(readShareToken('')).toBeNull();
  });
});
