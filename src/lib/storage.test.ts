// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { projectBackupJson } from './export';
import {
  ImportError,
  MAX_BLOCKS_PER_PAGE,
  MAX_PAGES,
  STORAGE_KEY,
  loadProjects,
  normalizeProject,
  parseImport,
  rekeyProject,
  saveProjects,
} from './storage';
import { instantiateTemplate } from './templates';

beforeEach(() => {
  localStorage.clear();
});

describe('project normalisation', () => {
  it('rejects values that are not projects', () => {
    expect(normalizeProject(null)).toBeNull();
    expect(normalizeProject({})).toBeNull();
    expect(normalizeProject({ pages: [] })).toBeNull();
    expect(normalizeProject({ pages: [{ blocks: [{ type: 'not-a-block' }] }] })).not.toBeNull();
  });

  it('coerces bad theme values, drops unknown blocks and repairs duplicate ids and slugs', () => {
    const source = instantiateTemplate('aurelia');
    const raw = JSON.parse(JSON.stringify(source));
    raw.id = 'bad id with spaces!';
    raw.name = '  Renamed  ';
    raw.theme.colors.primary = 'javascript:alert(1)';
    raw.theme.headingFont = 'comic-sans';
    raw.theme.radius = 9999;
    raw.pages[1].slug = raw.pages[0].slug;
    raw.pages[1].blocks[0].id = raw.pages[0].blocks[0].id;
    raw.pages[0].blocks.push({ id: 'x', type: 'bogus' });
    raw.pages[0].blocks.push({ type: 'hero', props: { title: 123 } });

    const project = normalizeProject(raw)!;
    expect(project).not.toBeNull();
    expect(project.id).not.toContain(' ');
    expect(project.name).toBe('Renamed');
    expect(project.theme.colors.primary).toMatch(/^#[0-9a-f]{6}$/i);
    expect(project.theme.headingFont).not.toBe('comic-sans');
    expect(project.theme.radius).toBeLessThanOrEqual(36);
    expect(project.pages[0].slug).not.toBe(project.pages[1].slug);
    expect(project.pages[0].blocks.some((b) => (b.type as string) === 'bogus')).toBe(false);
    const numericHero = project.pages[0].blocks.find((b) => b.type === 'hero' && b.props.title === '123');
    expect(numericHero).toBeTruthy();
    const ids = project.pages[0].blocks.map((b) => b.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('caps page and block counts to safe limits', () => {
    const source = instantiateTemplate('northstar');
    const raw = JSON.parse(JSON.stringify(source));
    raw.pages = Array.from({ length: MAX_PAGES + 5 }, (_, i) => ({
      name: `Page ${i}`,
      slug: `page-${i}`,
      blocks: Array.from({ length: MAX_BLOCKS_PER_PAGE + 3 }, () => ({ type: 'richText', props: { heading: 'Hi' } })),
    }));
    const project = normalizeProject(raw)!;
    expect(project.pages.length).toBe(MAX_PAGES);
    expect(project.pages[0].blocks.length).toBe(MAX_BLOCKS_PER_PAGE);
  });
});

describe('localStorage persistence', () => {
  it('saves and loads projects', () => {
    const projects = [instantiateTemplate('bloom'), instantiateTemplate('lumen')];
    const saved = saveProjects(projects, projects[0].id);
    expect(saved.ok).toBe(true);
    const loaded = loadProjects();
    expect(loaded.existed).toBe(true);
    expect(loaded.recovered).toBe(false);
    expect(loaded.projects.map((p) => p.name)).toEqual(projects.map((p) => p.name));
    expect(loaded.projects[0].pages.length).toBe(3);
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY)!);
    expect(raw.lastOpenedId).toBe(projects[0].id);
  });

  it('recovers from corrupt storage and keeps a backup copy', () => {
    localStorage.setItem(STORAGE_KEY, '{ definitely not json');
    const loaded = loadProjects();
    expect(loaded.projects).toEqual([]);
    expect(loaded.recovered).toBe(true);
    const keys: string[] = [];
    for (let i = 0; i < localStorage.length; i += 1) keys.push(localStorage.key(i) ?? '');
    expect(keys.filter((k) => k.startsWith(`${STORAGE_KEY}:recovered:`)).length).toBe(1);
  });

  it('reports quota errors without throwing', () => {
    vi.stubGlobal('localStorage', {
      setItem: () => {
        const error = new Error('quota');
        error.name = 'QuotaExceededError';
        throw error;
      },
    });
    try {
      const result = saveProjects([instantiateTemplate('northstar')]);
      expect(result.ok).toBe(false);
      if (!result.ok) expect(result.error).toMatch(/storage is full/i);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('reports unavailable storage without throwing', () => {
    vi.stubGlobal('localStorage', {
      setItem: () => {
        throw new Error('SecurityError');
      },
    });
    try {
      const result = saveProjects([instantiateTemplate('northstar')]);
      expect(result.ok).toBe(false);
      if (!result.ok) expect(result.error).toMatch(/unavailable/i);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});

describe('imports', () => {
  it('accepts single backups, project wrappers, arrays and project lists', () => {
    const project = instantiateTemplate('northstar');
    const backup = projectBackupJson(project);
    expect(parseImport(backup)).toHaveLength(1);
    expect(parseImport(JSON.stringify(project))).toHaveLength(1);
    expect(parseImport(JSON.stringify([project, instantiateTemplate('bloom')]))).toHaveLength(2);
    expect(parseImport(JSON.stringify({ projects: [project, instantiateTemplate('lumen')] }))).toHaveLength(2);
    expect(parseImport(backup)[0].pages.length).toBe(3);
  });

  it('throws helpful ImportError messages for bad input', () => {
    expect(() => parseImport('not json')).toThrow(ImportError);
    expect(() => parseImport('not json')).toThrow(/valid JSON/i);
    expect(() => parseImport('{"hello":"world"}')).toThrow(/No valid NEXUS project/i);
    expect(() => parseImport('[]')).toThrow(ImportError);
  });

  it('re-keys projects and pages for safe duplicates', () => {
    const project = instantiateTemplate('ember-oak');
    const copy = rekeyProject(project, ' copy');
    expect(copy.id).not.toBe(project.id);
    expect(copy.name).toBe(`${project.name} copy`);
    expect(copy.pages[0].id).not.toBe(project.pages[0].id);
    expect(copy.pages[0].blocks[0].id).toBe(project.pages[0].blocks[0].id);
  });
});
