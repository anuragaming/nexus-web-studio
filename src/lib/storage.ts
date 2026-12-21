import { BLOCK_DEFS, BLOCK_TYPES, createBlock } from './blocks';
import { normalizeTheme } from './siteCss';
import type { Block, BlockStyle, BlockType, Page, Project, SiteSettings } from './types';
import { uid, uniqueSlug } from './utils';

export const STORAGE_KEY = 'nexus-web-studio:v1';
export const MAX_PAGES = 40;
export const MAX_BLOCKS_PER_PAGE = 150;

const BACKGROUNDS: BlockStyle['background'][] = ['surface', 'soft', 'primary', 'accent', 'dark', 'gradient', 'none'];
const PADDINGS: BlockStyle['padding'][] = ['sm', 'md', 'lg', 'xl'];
const WIDTHS: BlockStyle['width'][] = ['narrow', 'contained', 'wide', 'full'];
const ALIGNS: BlockStyle['align'][] = ['left', 'center'];
const RADII: BlockStyle['radius'][] = ['default', 'sharp', 'soft', 'round', 'pill'];
const DEVICES = ['desktop', 'tablet', 'mobile'] as const;

const str = (value: unknown, max = 20000): string => (typeof value === 'string' ? value.slice(0, max) : value == null ? '' : String(value).slice(0, max));
const isRecord = (value: unknown): value is Record<string, unknown> => Boolean(value) && typeof value === 'object' && !Array.isArray(value);

function pick<T extends string>(value: unknown, allowed: readonly T[], fallback: T): T {
  return typeof value === 'string' && (allowed as readonly string[]).includes(value) ? (value as T) : fallback;
}

function safeId(value: unknown, prefix: string, used: Set<string>): string {
  let id = typeof value === 'string' && /^[A-Za-z0-9_-]{1,64}$/.test(value) ? value : uid(prefix);
  while (used.has(id)) id = uid(prefix);
  used.add(id);
  return id;
}

function normalizeListField(field: Extract<(typeof BLOCK_DEFS)[BlockType]['fields'][number], { kind: 'list' }>, rawValue: unknown): Record<string, unknown>[] {
  if (!Array.isArray(rawValue)) return [];
  const max = field.max ?? 24;
  const items: Record<string, unknown>[] = [];
  for (const rawItem of rawValue.slice(0, max)) {
    if (!isRecord(rawItem)) continue;
    const item: Record<string, unknown> = { ...field.defaultItem };
    for (const sub of field.fields) {
      const value = rawItem[sub.path];
      if (sub.kind === 'toggle') item[sub.path] = Boolean(value);
      else if (sub.kind === 'select' && sub.options?.length) {
        const allowed = sub.options.map((o) => o.value);
        item[sub.path] = typeof value === 'string' && allowed.includes(value) ? value : field.defaultItem[sub.path];
      } else if (typeof value === 'string') item[sub.path] = value.slice(0, sub.kind === 'textarea' ? 8000 : 4000);
      else if (typeof value === 'number') item[sub.path] = value;
    }
    items.push(item);
  }
  return items;
}

export function normalizeBlock(raw: unknown, usedIds: Set<string>): Block | null {
  if (!isRecord(raw)) return null;
  if (typeof raw.type !== 'string' || !(BLOCK_TYPES as string[]).includes(raw.type)) return null;
  const type = raw.type as BlockType;
  const def = BLOCK_DEFS[type];
  const base = createBlock(type);
  const props: Record<string, unknown> = { ...base.props };

  if (isRecord(raw.props)) {
    const rawProps = raw.props;
    for (const field of def.fields) {
      if (field.kind === 'list') {
        props[field.path] = normalizeListField(field, rawProps[field.path]);
      } else if (field.kind === 'toggle') {
        if (field.path in rawProps) props[field.path] = Boolean(rawProps[field.path]);
      } else if (field.kind === 'select' && field.options?.length) {
        const allowed = field.options.map((o) => o.value);
        if (field.path in rawProps) props[field.path] = pick(rawProps[field.path], allowed, String(base.props[field.path] ?? allowed[0]));
      } else if (field.kind === 'breakpoints') {
        if (Array.isArray(rawProps[field.path])) {
          props[field.path] = (rawProps[field.path] as unknown[]).filter((v): v is string => typeof v === 'string');
        }
      } else if (field.path in rawProps) {
        const value = rawProps[field.path];
        if (typeof value === 'string' || typeof value === 'number') props[field.path] = String(value).slice(0, 12000);
      }
    }
  }

  const rawStyle = isRecord(raw.style) ? raw.style : {};
  const style: BlockStyle = {
    background: pick(rawStyle.background, BACKGROUNDS, base.style.background),
    padding: pick(rawStyle.padding, PADDINGS, base.style.padding),
    width: pick(rawStyle.width, WIDTHS, base.style.width),
    align: pick(rawStyle.align, ALIGNS, base.style.align),
    radius: pick(rawStyle.radius, RADII, base.style.radius),
    hideOn: Array.isArray(rawStyle.hideOn)
      ? Array.from(new Set((rawStyle.hideOn as unknown[]).filter((v): v is (typeof DEVICES)[number] => typeof v === 'string' && (DEVICES as readonly string[]).includes(v))))
      : [],
  };

  const name = str(raw.name, 80).trim() || def.defaultName;
  return {
    id: safeId(raw.id, 'blk', usedIds),
    type,
    name,
    props,
    style,
  };
}

export function normalizePage(raw: unknown, index: number, usedSlugs: string[], usedPageIds: Set<string>): Page | null {
  if (!isRecord(raw)) return null;
  const name = str(raw.name, 80).trim() || `Page ${index + 1}`;
  const slugBase = str(raw.slug, 80).trim() || name;
  // Prefer a clean slug; reserve "home" only if it is actually requested or the first page has no slug.
  const slug = uniqueSlug(slugBase, usedSlugs);
  usedSlugs.push(slug);

  const rawSeo = isRecord(raw.seo) ? raw.seo : {};
  const usedBlockIds = new Set<string>();
  const rawBlocks = Array.isArray(raw.blocks) ? raw.blocks.slice(0, MAX_BLOCKS_PER_PAGE) : [];
  const blocks: Block[] = [];
  for (const rawBlock of rawBlocks) {
    const block = normalizeBlock(rawBlock, usedBlockIds);
    if (block) blocks.push(block);
  }

  return {
    id: safeId(raw.id, 'pg', usedPageIds),
    name,
    slug,
    seo: {
      title: str(rawSeo.title, 200),
      description: str(rawSeo.description, 400),
    },
    blocks,
  };
}

const DEFAULT_SETTINGS: SiteSettings = {
  brandName: 'Your Studio',
  navCtaLabel: 'Say hello',
  navCtaHref: 'mailto:hello@example.com',
  footerText: '',
  footerEmail: '',
  footerNote: '',
};

function normalizeSettings(raw: unknown): SiteSettings {
  const r = isRecord(raw) ? raw : {};
  return {
    brandName: str(r.brandName, 80).trim() || DEFAULT_SETTINGS.brandName,
    navCtaLabel: str(r.navCtaLabel, 60).trim(),
    navCtaHref: str(r.navCtaHref, 500).trim(),
    footerText: str(r.footerText, 600),
    footerEmail: str(r.footerEmail, 200).trim(),
    footerNote: str(r.footerNote, 200),
  };
}

/** Validate and coerce arbitrary JSON into a safe, renderable Project. */
export function normalizeProject(raw: unknown): Project | null {
  if (!isRecord(raw)) return null;
  if (!Array.isArray(raw.pages) || raw.pages.length === 0) return null;

  const now = Date.now();
  const usedSlugs: string[] = [];
  const usedPageIds = new Set<string>();
  const pages: Page[] = [];
  for (let i = 0; i < Math.min(raw.pages.length, MAX_PAGES); i += 1) {
    const page = normalizePage(raw.pages[i], i, usedSlugs, usedPageIds);
    if (page) pages.push(page);
  }
  if (pages.length === 0) return null;

  const rawTheme = isRecord(raw.theme) ? raw.theme : undefined;
  const theme = normalizeTheme(rawTheme as unknown as Project['theme']);
  const createdAt = typeof raw.createdAt === 'number' && Number.isFinite(raw.createdAt) ? raw.createdAt : now;
  const updatedAt = typeof raw.updatedAt === 'number' && Number.isFinite(raw.updatedAt) ? raw.updatedAt : createdAt;

  const project: Project = {
    schemaVersion: 1,
    id: typeof raw.id === 'string' && /^[A-Za-z0-9_-]{1,64}$/.test(raw.id) ? raw.id : uid('prj'),
    name: str(raw.name, 100).trim() || 'Untitled site',
    description: str(raw.description, 400),
    createdAt,
    updatedAt,
    theme,
    settings: normalizeSettings(raw.settings),
    pages,
  };
  if (typeof raw.sourceTemplate === 'string' && raw.sourceTemplate.trim()) {
    project.sourceTemplate = raw.sourceTemplate.trim().slice(0, 60);
  }
  return project;
}

/* ------------------------------------------------------------------ */
/* localStorage persistence                                            */
/* ------------------------------------------------------------------ */

interface StoredState {
  version: 1;
  projects: Project[];
  lastOpenedId?: string | null;
  savedAt?: number;
}

export interface LoadResult {
  projects: Project[];
  existed: boolean;
  recovered: boolean;
}

export function loadProjects(): LoadResult {
  if (typeof localStorage === 'undefined') return { projects: [], existed: false, recovered: false };
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
  } catch {
    return { projects: [], existed: false, recovered: false };
  }
  if (raw == null) return { projects: [], existed: false, recovered: false };
  try {
    const parsed: unknown = JSON.parse(raw);
    const list = Array.isArray(parsed)
      ? parsed
      : isRecord(parsed) && Array.isArray(parsed.projects)
        ? parsed.projects
        : [];
    const seen = new Set<string>();
    const projects: Project[] = [];
    for (const item of list) {
      const project = normalizeProject(item);
      if (!project) continue;
      if (seen.has(project.id)) project.id = uid('prj');
      seen.add(project.id);
      projects.push(project);
    }
    return { projects, existed: true, recovered: false };
  } catch {
    try {
      localStorage.setItem(`${STORAGE_KEY}:recovered:${Date.now()}`, raw.slice(0, 500000));
    } catch {
      /* ignore backup failure */
    }
    return { projects: [], existed: false, recovered: true };
  }
}

export type SaveResult = { ok: true } | { ok: false; error: string };

export function saveProjects(projects: Project[], lastOpenedId?: string | null): SaveResult {
  if (typeof localStorage === 'undefined') return { ok: false, error: 'Browser storage is not available in this environment.' };
  const payload: StoredState = { version: 1, projects, lastOpenedId: lastOpenedId ?? null, savedAt: Date.now() };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    return { ok: true };
  } catch (error) {
    const name = (error as { name?: string } | null)?.name ?? '';
    const quota = name === 'QuotaExceededError' || name === 'NS_ERROR_DOM_QUOTA_REACHED' || (error as { code?: number } | null)?.code === 22;
    return {
      ok: false,
      error: quota
        ? 'Browser storage is full. Export a backup and remove large image uploads to keep saving.'
        : 'Browser storage is unavailable right now. Your changes stay in this tab until you export a backup.',
    };
  }
}

/* ------------------------------------------------------------------ */
/* Import                                                              */
/* ------------------------------------------------------------------ */

export class ImportError extends Error {}

/** Parse a JSON backup or project file into validated projects. */
export function parseImport(text: string): Project[] {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new ImportError('That file isn’t valid JSON. Choose a .nexus.json backup exported from NEXUS Web Studio.');
  }

  let candidates: unknown[] = [];
  if (Array.isArray(data)) {
    candidates = data;
  } else if (isRecord(data)) {
    if (Array.isArray(data.projects)) candidates = data.projects;
    else if ('project' in data) candidates = [data.project];
    else if (Array.isArray(data.pages)) candidates = [data];
    else if (Array.isArray(data.sites)) candidates = data.sites;
  }

  const projects: Project[] = [];
  for (const candidate of candidates) {
    const project = normalizeProject(candidate);
    if (project) projects.push(project);
  }
  if (projects.length === 0) {
    throw new ImportError('No valid NEXUS project was found in that file. Make sure it is a project backup and includes at least one page.');
  }
  return projects;
}

/** Re-key a project (and its pages) so imported copies never collide. */
export function rekeyProject(project: Project, nameSuffix?: string): Project {
  return {
    ...project,
    id: uid('prj'),
    name: nameSuffix ? `${project.name}${nameSuffix}`.slice(0, 100) : project.name,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    pages: project.pages.map((page) => ({ ...page, id: uid('pg') })),
  };
}
