import { useSyncExternalStore } from 'react';
import { createBlock } from './blocks';
import { downloadBlob, downloadProjectBackup, exportSite, type ExportResult } from './export';
import { readShareToken } from './share';
import { STORAGE_KEY, loadProjects, parseImport, rekeyProject, saveProjects } from './storage';
import { createBlankProject, getTemplate, instantiateTemplate } from './templates';
import { getPreset, makeTheme } from './theme';
import type { Block, BlockStyle, BlockType, Device, Page, Project, SiteSettings, Theme, ThemeColors } from './types';
import { deepClone, setByPath, slugify, uid, uniqueSlug } from './utils';

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export type DashboardTab = 'projects' | 'templates' | 'guide';
export type StudioTab = 'blocks' | 'layers' | 'pages';
export type InspectorTab = 'design' | 'theme' | 'page' | 'audit';

export type Route = { name: 'dashboard'; tab: DashboardTab } | { name: 'studio'; projectId: string };

export interface Toast {
  id: string;
  message: string;
  tone: 'info' | 'success' | 'error';
  action?: { label: string; run: () => void };
}

export interface PreviewState {
  pageId: string;
}

export type ModalState =
  | { type: 'export' }
  | { type: 'share' }
  | { type: 'shortcuts' }
  | { type: 'shared'; token: string }
  | {
      type: 'confirm';
      title: string;
      message: string;
      confirmLabel: string;
      cancelLabel?: string;
      tone?: 'danger' | 'primary';
      onConfirm: () => void;
    };

export interface AppState {
  hydrated: boolean;
  projects: Project[];
  route: Route;
  activePageId: string | null;
  selectedBlockId: string | null;
  device: Device;
  studioTab: StudioTab;
  inspectorTab: InspectorTab;
  preview: PreviewState | null;
  past: Project[];
  future: Project[];
  saveState: 'saved' | 'saving' | 'error';
  lastSavedAt: number | null;
  storageError: string | null;
  toasts: Toast[];
  modal: ModalState | null;
  scrollRequest: { id: string; nonce: number } | null;
  mobilePanel: 'left' | 'right' | null;
  recovered: boolean;
}

/* ------------------------------------------------------------------ */
/* Hash routing                                                        */
/* ------------------------------------------------------------------ */

export function routeToHash(route: Route): string {
  if (route.name === 'studio') return `#/studio/${encodeURIComponent(route.projectId)}`;
  return route.tab === 'projects' ? '#/' : `#/${route.tab}`;
}

export function parseRoute(hash: string): Route {
  const clean = hash.replace(/^#\/?/, '');
  const parts = clean.split('/').filter(Boolean);
  if (parts[0] === 'studio' && parts[1]) {
    try {
      return { name: 'studio', projectId: decodeURIComponent(parts[1]) };
    } catch {
      return { name: 'dashboard', tab: 'projects' };
    }
  }
  if (parts[0] === 'templates') return { name: 'dashboard', tab: 'templates' };
  if (parts[0] === 'guide') return { name: 'dashboard', tab: 'guide' };
  return { name: 'dashboard', tab: 'projects' };
}

/* ------------------------------------------------------------------ */
/* Initial state                                                       */
/* ------------------------------------------------------------------ */

const MAX_HISTORY = 60;
const COALESCE_MS = 1400;

function uniqueName(base: string, taken: Set<string>): string {
  const trimmed = base.trim() || 'Untitled';
  if (!taken.has(trimmed.toLowerCase())) return trimmed;
  let i = 2;
  while (taken.has(`${trimmed} ${i}`.toLowerCase())) i += 1;
  return `${trimmed} ${i}`;
}

function buildInitialState(): AppState {
  const loaded = loadProjects();
  let projects = loaded.projects;
  if (!loaded.existed && projects.length === 0) {
    const sample = instantiateTemplate('northstar');
    sample.name = 'Northstar';
    sample.description = 'Sample SaaS site — edit it freely or start fresh from a template.';
    projects = [sample];
    saveProjects(projects, null);
  }

  const hash = typeof window !== 'undefined' ? window.location.hash : '';
  const shareToken = readShareToken(hash);
  let route: Route = shareToken ? { name: 'dashboard', tab: 'projects' } : parseRoute(hash);
  if (route.name === 'studio') {
    const wanted = route.projectId;
    if (!projects.some((p) => p.id === wanted)) route = { name: 'dashboard', tab: 'projects' };
  }
  const active = route.name === 'studio' ? (projects.find((p) => p.id === route.projectId) ?? null) : null;

  return {
    hydrated: true,
    projects,
    route,
    activePageId: active?.pages[0]?.id ?? null,
    selectedBlockId: null,
    device: 'desktop',
    studioTab: 'blocks',
    inspectorTab: 'design',
    preview: null,
    past: [],
    future: [],
    saveState: 'saved',
    lastSavedAt: Date.now(),
    storageError: null,
    toasts: [],
    modal: shareToken ? { type: 'shared', token: shareToken } : null,
    scrollRequest: null,
    mobilePanel: null,
    recovered: loaded.recovered,
  };
}

let state: AppState = buildInitialState();

const listeners = new Set<() => void>();

function emit(): void {
  for (const listener of listeners) listener();
}

function setState(patch: Partial<AppState>): void {
  state = { ...state, ...patch };
  emit();
}

export function getState(): AppState {
  return state;
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Subscribe a React component to the whole app state. */
export function useAppState(): AppState {
  return useSyncExternalStore(subscribe, getState, getState);
}

/* ------------------------------------------------------------------ */
/* Derived helpers                                                     */
/* ------------------------------------------------------------------ */

export function activeProject(s: AppState = state): Project | null {
  if (s.route.name !== 'studio') return null;
  const id = s.route.projectId;
  return s.projects.find((p) => p.id === id) ?? null;
}

export function activePage(s: AppState = state): Page | null {
  const project = activeProject(s);
  if (!project) return null;
  return project.pages.find((p) => p.id === s.activePageId) ?? project.pages[0] ?? null;
}

export function activeBlock(s: AppState = state): Block | null {
  const page = activePage(s);
  if (!page) return null;
  return page.blocks.find((b) => b.id === s.selectedBlockId) ?? null;
}

export function canUndo(s: AppState = state): boolean {
  return s.past.length > 0;
}

export function canRedo(s: AppState = state): boolean {
  return s.future.length > 0;
}

/* ------------------------------------------------------------------ */
/* Persistence                                                         */
/* ------------------------------------------------------------------ */

let saveTimer: ReturnType<typeof setTimeout> | null = null;
let lastStorageToastAt = 0;
let lastOpenedId: string | null = state.route.name === 'studio' ? state.route.projectId : null;

function flushSave(): void {
  if (saveTimer) {
    clearTimeout(saveTimer);
    saveTimer = null;
  }
  const result = saveProjects(state.projects, lastOpenedId);
  if (result.ok) {
    setState({ saveState: 'saved', lastSavedAt: Date.now(), storageError: null });
  } else {
    setState({ saveState: 'error', storageError: result.error });
    if (Date.now() - lastStorageToastAt > 8000) {
      lastStorageToastAt = Date.now();
      toast(result.error, 'error');
    }
  }
}

function scheduleSave(immediate = false): void {
  if (immediate) {
    flushSave();
    return;
  }
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(flushSave, 320);
}

/** Force a save right now (Cmd/Ctrl+S or leaving the page). */
export function saveNow(notify = false): void {
  flushSave();
  if (notify) {
    if (state.saveState === 'saved') toast('All changes saved to this browser.', 'success');
    else if (state.storageError) toast(state.storageError, 'error');
  }
}

/* ------------------------------------------------------------------ */
/* Toasts                                                              */
/* ------------------------------------------------------------------ */

let toastSeq = 0;

export function toast(message: string, tone: Toast['tone'] = 'info', action?: Toast['action']): void {
  const id = `toast_${++toastSeq}`;
  const next: Toast = { id, message, tone, ...(action ? { action } : {}) };
  setState({ toasts: [...state.toasts.slice(-2), next] });
  setTimeout(() => dismissToast(id), tone === 'error' ? 6500 : action ? 5000 : 3200);
}

export function dismissToast(id: string): void {
  if (!state.toasts.some((t) => t.id === id)) return;
  setState({ toasts: state.toasts.filter((t) => t.id !== id) });
}

/* ------------------------------------------------------------------ */
/* Navigation                                                          */
/* ------------------------------------------------------------------ */

let lastCoalesceKey: string | null = null;
let lastCoalesceAt = 0;

function applyRoute(route: Route): void {
  if (route.name === 'dashboard') {
    if (state.route.name === 'dashboard' && state.route.tab === route.tab) {
      if (state.modal?.type === 'shared') setState({ modal: null });
      return;
    }
    setState({
      route,
      preview: null,
      modal: state.modal?.type === 'shared' ? state.modal : null,
      mobilePanel: null,
      selectedBlockId: null,
    });
    return;
  }

  const project = state.projects.find((p) => p.id === route.projectId);
  if (!project) {
    toast('That project no longer exists.', 'error');
    const fallback = '#/';
    if (typeof window !== 'undefined' && window.location.hash !== fallback) {
      window.location.hash = fallback;
    } else {
      setState({ route: { name: 'dashboard', tab: 'projects' }, preview: null, modal: null, activePageId: null, selectedBlockId: null });
    }
    return;
  }
  if (state.route.name === 'studio' && state.route.projectId === route.projectId) return;

  lastCoalesceKey = null;
  lastOpenedId = project.id;
  setState({
    route,
    activePageId: project.pages[0]?.id ?? null,
    selectedBlockId: null,
    device: 'desktop',
    inspectorTab: 'design',
    studioTab: 'blocks',
    preview: null,
    modal: null,
    mobilePanel: null,
    scrollRequest: null,
    past: [],
    future: [],
  });
}

export function navigate(route: Route): void {
  applyRoute(route);
  if (typeof window === 'undefined') return;
  const hash = routeToHash(route);
  if (window.location.hash !== hash) {
    // Use replaceState when leaving a shared link so Back doesn't trap the visitor.
    if (readShareToken(window.location.hash)) {
      window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}${hash}`);
    } else {
      window.location.hash = hash;
    }
  }
}

export function openProject(id: string): void {
  navigate({ name: 'studio', projectId: id });
}

export function goDashboard(tab: DashboardTab = 'projects'): void {
  navigate({ name: 'dashboard', tab });
}

function handleHashChange(): void {
  const hash = window.location.hash;
  const token = readShareToken(hash);
  if (token) {
    setState({ modal: { type: 'shared', token } });
    return;
  }
  if (state.modal?.type === 'shared') {
    setState({ modal: null });
  }
  const route = parseRoute(hash);
  applyRoute(route);
}

/** Keep multiple open tabs of the studio in sync with localStorage. */
function handleStorage(event: StorageEvent): void {
  if (event.key !== STORAGE_KEY) return;
  // This tab has edits waiting to be written; let its own save win.
  if (saveTimer) return;
  const nextProjects = loadProjects().projects;
  if (JSON.stringify(nextProjects) === JSON.stringify(state.projects)) return;

  let route = state.route;
  let activePageId = state.activePageId;
  let selectedBlockId = state.selectedBlockId;
  let preview = state.preview;
  if (route.name === 'studio') {
    const routeProjectId = route.projectId;
    const project = nextProjects.find((p) => p.id === routeProjectId);
    if (!project) {
      route = { name: 'dashboard', tab: 'projects' };
      activePageId = null;
      selectedBlockId = null;
      preview = null;
      if (typeof window !== 'undefined') {
        window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}#/`);
      }
    } else {
      const page = project.pages.find((p) => p.id === activePageId) ?? project.pages[0] ?? null;
      activePageId = page?.id ?? null;
      selectedBlockId = page && selectedBlockId && page.blocks.some((b) => b.id === selectedBlockId) ? selectedBlockId : null;
      if (preview && !project.pages.some((p) => p.id === preview!.pageId)) preview = null;
    }
  }

  setState({
    projects: nextProjects,
    route,
    activePageId,
    selectedBlockId,
    preview,
    past: [],
    future: [],
    saveState: 'saved',
    storageError: null,
  });
}

if (typeof window !== 'undefined') {
  window.addEventListener('hashchange', handleHashChange);
  window.addEventListener('storage', handleStorage);
  window.addEventListener('pagehide', () => {
    if (saveTimer) flushSave();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden' && saveTimer) flushSave();
  });
}

/* ------------------------------------------------------------------ */
/* History                                                             */
/* ------------------------------------------------------------------ */

function commit(recipe: (draft: Project) => void, opts: { coalesce?: string; history?: boolean } = {}): boolean {
  const route = state.route;
  if (route.name !== 'studio') return false;
  const index = state.projects.findIndex((p) => p.id === route.projectId);
  if (index < 0) return false;
  const current = state.projects[index];
  const next = deepClone(current);
  recipe(next);
  next.updatedAt = Date.now();

  let past = state.past;
  let future = state.future;
  if (opts.history !== false) {
    const now = Date.now();
    const coalesce = Boolean(
      opts.coalesce && lastCoalesceKey === opts.coalesce && now - lastCoalesceAt < COALESCE_MS && past.length > 0,
    );
    if (!coalesce) {
      past = [...past, deepClone(current)].slice(-MAX_HISTORY);
      future = [];
    }
    lastCoalesceKey = opts.coalesce ?? null;
    lastCoalesceAt = now;
  }

  const projects = [...state.projects];
  projects[index] = next;

  let activePageId = state.activePageId;
  let selectedBlockId = state.selectedBlockId;
  if (activePageId && !next.pages.some((p) => p.id === activePageId)) {
    activePageId = next.pages[0]?.id ?? null;
    selectedBlockId = null;
  }
  if (selectedBlockId) {
    const page = next.pages.find((p) => p.id === activePageId);
    if (!page || !page.blocks.some((b) => b.id === selectedBlockId)) selectedBlockId = null;
  }

  setState({ projects, past, future, activePageId, selectedBlockId, saveState: 'saving' });
  scheduleSave();
  return true;
}

export function undo(): void {
  const route = state.route;
  if (route.name !== 'studio' || state.past.length === 0) return;
  const index = state.projects.findIndex((p) => p.id === route.projectId);
  if (index < 0) return;
  const current = state.projects[index];
  const previous = state.past[state.past.length - 1];
  const past = state.past.slice(0, -1);
  const future = [deepClone(current), ...state.future].slice(0, MAX_HISTORY);
  const projects = [...state.projects];
  projects[index] = previous;
  const page = previous.pages.find((p) => p.id === state.activePageId) ?? previous.pages[0] ?? null;
  const selected = page && state.selectedBlockId && page.blocks.some((b) => b.id === state.selectedBlockId) ? state.selectedBlockId : null;
  lastCoalesceKey = null;
  setState({ projects, past, future, activePageId: page?.id ?? null, selectedBlockId: selected, saveState: 'saving' });
  scheduleSave();
}

export function redo(): void {
  const route = state.route;
  if (route.name !== 'studio' || state.future.length === 0) return;
  const index = state.projects.findIndex((p) => p.id === route.projectId);
  if (index < 0) return;
  const current = state.projects[index];
  const next = state.future[0];
  const future = state.future.slice(1);
  const past = [...state.past, deepClone(current)].slice(-MAX_HISTORY);
  const projects = [...state.projects];
  projects[index] = next;
  const page = next.pages.find((p) => p.id === state.activePageId) ?? next.pages[0] ?? null;
  const selected = page && state.selectedBlockId && page.blocks.some((b) => b.id === state.selectedBlockId) ? state.selectedBlockId : null;
  lastCoalesceKey = null;
  setState({ projects, past, future, activePageId: page?.id ?? null, selectedBlockId: selected, saveState: 'saving' });
  scheduleSave();
}

/* ------------------------------------------------------------------ */
/* Modal & transient UI                                                */
/* ------------------------------------------------------------------ */

export function openModal(modal: ModalState): void {
  setState({ modal });
}

export function closeModal(): void {
  const wasShared = state.modal?.type === 'shared';
  setState({ modal: null });
  if (wasShared && typeof window !== 'undefined' && readShareToken(window.location.hash)) {
    const clean = `${window.location.pathname}${window.location.search}#/`;
    window.history.replaceState(null, '', clean);
  }
}

export function setMobilePanel(panel: 'left' | 'right' | null): void {
  setState({ mobilePanel: panel });
}

/* ------------------------------------------------------------------ */
/* Project library                                                     */
/* ------------------------------------------------------------------ */

function uniqueProjectName(base: string): string {
  return uniqueName(base, new Set(state.projects.map((p) => p.name.toLowerCase())));
}

export function createFromTemplate(templateId: string): Project | null {
  const template = getTemplate(templateId);
  if (!template) {
    toast('That template could not be found.', 'error');
    return null;
  }
  const project = instantiateTemplate(templateId);
  project.name = uniqueProjectName(template.name);
  const projects = [project, ...state.projects];
  lastOpenedId = project.id;
  setState({ projects, saveState: 'saving' });
  saveNow();
  applyRoute({ name: 'studio', projectId: project.id });
  if (typeof window !== 'undefined') {
    const hash = routeToHash({ name: 'studio', projectId: project.id });
    if (window.location.hash !== hash) window.location.hash = hash;
  }
  toast(`Created “${project.name}” from the ${template.name} template.`, 'success');
  return project;
}

export function createBlank(): Project | null {
  const project = createBlankProject(uniqueProjectName('Untitled site'));
  const projects = [project, ...state.projects];
  lastOpenedId = project.id;
  setState({ projects, saveState: 'saving' });
  saveNow();
  applyRoute({ name: 'studio', projectId: project.id });
  if (typeof window !== 'undefined') {
    const hash = routeToHash({ name: 'studio', projectId: project.id });
    if (window.location.hash !== hash) window.location.hash = hash;
  }
  toast('Blank project created — add your first blocks from the left panel.', 'success');
  return project;
}

export function duplicateProject(id: string): Project | null {
  const index = state.projects.findIndex((p) => p.id === id);
  if (index < 0) return null;
  const copy = deepClone(state.projects[index]);
  copy.id = uid('prj');
  copy.name = uniqueProjectName(`${copy.name} copy`);
  copy.createdAt = Date.now();
  copy.updatedAt = Date.now();
  copy.pages = copy.pages.map((p) => ({ ...p, id: uid('pg') }));
  const projects = [...state.projects];
  projects.splice(index + 1, 0, copy);
  setState({ projects, saveState: 'saving' });
  saveNow();
  toast(`Duplicated as “${copy.name}”.`, 'success');
  return copy;
}

export function deleteProject(id: string): void {
  const project = state.projects.find((p) => p.id === id);
  if (!project) return;
  const projects = state.projects.filter((p) => p.id !== id);
  const wasActive = state.route.name === 'studio' && state.route.projectId === id;
  setState({ projects, saveState: 'saving' });
  if (wasActive) {
    lastOpenedId = null;
    applyRoute({ name: 'dashboard', tab: 'projects' });
    if (typeof window !== 'undefined' && window.location.hash !== '#/') window.location.hash = '#/';
  }
  saveNow();
  toast(`Deleted “${project.name}”.`, 'info');
}

export function requestDeleteProject(id: string): void {
  const project = state.projects.find((p) => p.id === id);
  if (!project) return;
  openModal({
    type: 'confirm',
    title: `Delete “${project.name}”?`,
    message: 'This removes the project and all of its pages from this browser. Export a JSON backup first if you may want it later.',
    confirmLabel: 'Delete project',
    tone: 'danger',
    onConfirm: () => deleteProject(id),
  });
}

export function updateProjectMeta(id: string, patch: Partial<Pick<Project, 'name' | 'description'>>): void {
  const index = state.projects.findIndex((p) => p.id === id);
  if (index < 0) return;
  const projects = [...state.projects];
  projects[index] = { ...projects[index], ...patch, updatedAt: Date.now() };
  setState({ projects, saveState: 'saving' });
  scheduleSave();
}

export function exportProjectBackup(id: string): void {
  const project = state.projects.find((p) => p.id === id);
  if (!project) return;
  downloadProjectBackup(project);
  toast(`Backup for “${project.name}” downloaded.`, 'success');
}

export function importProjectsFromText(text: string): Project[] {
  const parsed = parseImport(text);
  const existingIds = new Set(state.projects.map((p) => p.id));
  const existingNames = new Set(state.projects.map((p) => p.name.toLowerCase()));
  const added: Project[] = [];
  for (const item of parsed) {
    let project = item;
    if (existingIds.has(project.id)) project = rekeyProject(project);
    const unique = uniqueName(project.name, existingNames);
    if (unique !== project.name) project = { ...project, name: unique };
    existingIds.add(project.id);
    existingNames.add(project.name.toLowerCase());
    added.push(project);
  }
  setState({ projects: [...added, ...state.projects], saveState: 'saving' });
  saveNow();
  return added;
}

/* ------------------------------------------------------------------ */
/* Studio — navigation & selection                                     */
/* ------------------------------------------------------------------ */

let scrollSeq = 0;

export function setActivePage(pageId: string): void {
  const project = activeProject();
  if (!project || !project.pages.some((p) => p.id === pageId)) return;
  if (state.activePageId === pageId) return;
  lastCoalesceKey = null;
  setState({
    activePageId: pageId,
    selectedBlockId: null,
    scrollRequest: null,
    preview: null,
    mobilePanel: state.mobilePanel === 'right' ? null : state.mobilePanel,
  });
}

export function selectBlock(blockId: string | null, opts: { scroll?: boolean; keepInspector?: boolean } = {}): void {
  if (blockId) {
    const page = activePage();
    if (!page || !page.blocks.some((b) => b.id === blockId)) return;
  }
  if (state.selectedBlockId !== blockId) lastCoalesceKey = null;
  const patch: Partial<AppState> = { selectedBlockId: blockId };
  if (blockId && !opts.keepInspector) patch.inspectorTab = 'design';
  if (blockId && opts.scroll) patch.scrollRequest = { id: blockId, nonce: ++scrollSeq };
  setState(patch);
}

export function focusBlockFromAudit(blockId: string): void {
  const project = activeProject();
  if (!project) return;
  const page = project.pages.find((p) => p.blocks.some((b) => b.id === blockId));
  if (!page) return;
  lastCoalesceKey = null;
  setState({
    activePageId: page.id,
    selectedBlockId: blockId,
    inspectorTab: 'design',
    scrollRequest: { id: blockId, nonce: ++scrollSeq },
    mobilePanel: null,
  });
}

export function setDevice(device: Device): void {
  setState({ device });
}

export function setStudioTab(tab: StudioTab): void {
  setState({ studioTab: tab, mobilePanel: 'left' });
}

export function setInspectorTab(tab: InspectorTab): void {
  setState({ inspectorTab: tab, mobilePanel: 'right' });
}

/* ------------------------------------------------------------------ */
/* Studio — blocks                                                     */
/* ------------------------------------------------------------------ */

export function addBlock(type: BlockType, index?: number): void {
  const page = activePage();
  if (!page) return;
  const block = createBlock(type);
  const selectedIndex = state.selectedBlockId ? page.blocks.findIndex((b) => b.id === state.selectedBlockId) : -1;
  const at = index ?? (selectedIndex >= 0 ? selectedIndex + 1 : page.blocks.length);
  commit((draft) => {
    const target = draft.pages.find((p) => p.id === page.id);
    if (!target) return;
    target.blocks.splice(Math.max(0, Math.min(at, target.blocks.length)), 0, block);
  });
  lastCoalesceKey = null;
  setState({
    selectedBlockId: block.id,
    inspectorTab: 'design',
    scrollRequest: { id: block.id, nonce: ++scrollSeq },
    mobilePanel: null,
  });
  toast(`Added ${block.name} block.`, 'success');
}

export function duplicateBlock(blockId: string): void {
  const page = activePage();
  if (!page) return;
  const index = page.blocks.findIndex((b) => b.id === blockId);
  if (index < 0) return;
  const original = page.blocks[index];
  const copy = deepClone(original);
  copy.id = uid('blk');
  copy.name = `${original.name} copy`.slice(0, 80);
  commit((draft) => {
    const target = draft.pages.find((p) => p.id === page.id);
    if (!target) return;
    target.blocks.splice(index + 1, 0, copy);
  });
  lastCoalesceKey = null;
  setState({
    selectedBlockId: copy.id,
    scrollRequest: { id: copy.id, nonce: ++scrollSeq },
    mobilePanel: null,
  });
  toast('Block duplicated.', 'success');
}

export function deleteBlock(blockId: string): void {
  const page = activePage();
  if (!page) return;
  const index = page.blocks.findIndex((b) => b.id === blockId);
  if (index < 0) return;
  const neighbor = page.blocks[index + 1] ?? page.blocks[index - 1] ?? null;
  commit((draft) => {
    const target = draft.pages.find((p) => p.id === page.id);
    if (!target) return;
    target.blocks = target.blocks.filter((b) => b.id !== blockId);
  });
  lastCoalesceKey = null;
  setState({ selectedBlockId: neighbor?.id ?? null, mobilePanel: null });
  toast('Block deleted.', 'info', { label: 'Undo', run: undo });
}

export function moveBlock(blockId: string, direction: -1 | 1): void {
  const page = activePage();
  if (!page) return;
  const index = page.blocks.findIndex((b) => b.id === blockId);
  const targetIndex = index + direction;
  if (index < 0 || targetIndex < 0 || targetIndex >= page.blocks.length) return;
  commit((draft) => {
    const target = draft.pages.find((p) => p.id === page.id);
    if (!target) return;
    const [item] = target.blocks.splice(index, 1);
    target.blocks.splice(targetIndex, 0, item);
  });
  lastCoalesceKey = null;
  setState({ selectedBlockId: blockId, scrollRequest: { id: blockId, nonce: ++scrollSeq } });
}

export function reorderBlock(fromIndex: number, toIndex: number): void {
  const page = activePage();
  if (!page) return;
  if (fromIndex === toIndex || fromIndex < 0 || fromIndex >= page.blocks.length) return;
  const clampedTo = Math.max(0, Math.min(toIndex, page.blocks.length - 1));
  const movedId = page.blocks[fromIndex]?.id;
  if (!movedId) return;
  commit((draft) => {
    const target = draft.pages.find((p) => p.id === page.id);
    if (!target) return;
    const [item] = target.blocks.splice(fromIndex, 1);
    target.blocks.splice(clampedTo, 0, item);
  });
  lastCoalesceKey = null;
  setState({ selectedBlockId: movedId, scrollRequest: { id: movedId, nonce: ++scrollSeq } });
}

export function renameBlock(blockId: string, name: string): void {
  const page = activePage();
  if (!page) return;
  commit(
    (draft) => {
      const block = draft.pages.find((p) => p.id === page.id)?.blocks.find((b) => b.id === blockId);
      if (block) block.name = name.slice(0, 80);
    },
    { coalesce: `block-name:${blockId}` },
  );
}

export function updateBlockProp(blockId: string, path: string, value: unknown, opts: { coalesce?: boolean } = {}): void {
  const page = activePage();
  if (!page) return;
  commit(
    (draft) => {
      const block = draft.pages.find((p) => p.id === page.id)?.blocks.find((b) => b.id === blockId);
      if (!block) return;
      block.props = setByPath(block.props, path, value);
    },
    { coalesce: opts.coalesce === false ? undefined : `prop:${blockId}:${path}` },
  );
}

export function updateBlockStyle(blockId: string, path: keyof BlockStyle | string, value: unknown): void {
  const page = activePage();
  if (!page) return;
  commit(
    (draft) => {
      const block = draft.pages.find((p) => p.id === page.id)?.blocks.find((b) => b.id === blockId);
      if (!block) return;
      block.style = setByPath(block.style, path, value);
    },
    { coalesce: `style:${blockId}:${path}` },
  );
}

/* ------------------------------------------------------------------ */
/* Studio — pages                                                      */
/* ------------------------------------------------------------------ */

export function addPage(): void {
  const project = activeProject();
  if (!project) return;
  const taken = project.pages.map((p) => p.slug);
  const count = project.pages.length + 1;
  const name = `Page ${count}`;
  const slug = uniqueSlug('page', taken);
  const brand = project.settings.brandName.trim() || project.name;
  const newPage: Page = {
    id: uid('pg'),
    name,
    slug,
    seo: { title: `${name} — ${brand}`, description: '' },
    blocks: [],
  };
  commit((draft) => {
    draft.pages.push(newPage);
  });
  lastCoalesceKey = null;
  setState({ activePageId: newPage.id, selectedBlockId: null, inspectorTab: 'page', scrollRequest: null, mobilePanel: null });
  toast(`Added “${name}”. Give it a title and add some blocks.`, 'success');
}

export function duplicatePage(pageId: string): void {
  const project = activeProject();
  if (!project) return;
  const index = project.pages.findIndex((p) => p.id === pageId);
  if (index < 0) return;
  const original = project.pages[index];
  const taken = project.pages.map((p) => p.slug);
  const copy: Page = {
    ...deepClone(original),
    id: uid('pg'),
    name: `${original.name} copy`.slice(0, 80),
    slug: uniqueSlug(`${original.slug}-copy`, taken),
    blocks: original.blocks.map((b) => ({ ...deepClone(b), id: uid('blk') })),
  };
  commit((draft) => {
    draft.pages.splice(index + 1, 0, copy);
  });
  lastCoalesceKey = null;
  setState({ activePageId: copy.id, selectedBlockId: null, inspectorTab: 'page', scrollRequest: null, mobilePanel: null });
  toast(`Duplicated page as “${copy.name}”.`, 'success');
}

export function deletePage(pageId: string): void {
  const project = activeProject();
  if (!project) return;
  if (project.pages.length <= 1) {
    toast('A site needs at least one page. Add another page before deleting this one.', 'error');
    return;
  }
  const index = project.pages.findIndex((p) => p.id === pageId);
  if (index < 0) return;
  const neighbor = project.pages[index + 1] ?? project.pages[index - 1] ?? null;
  const wasActive = state.activePageId === pageId;
  commit((draft) => {
    draft.pages = draft.pages.filter((p) => p.id !== pageId);
  });
  lastCoalesceKey = null;
  if (wasActive) {
    setState({ activePageId: neighbor?.id ?? null, selectedBlockId: null, scrollRequest: null });
  }
  toast('Page deleted.', 'info', { label: 'Undo', run: undo });
}

export function updatePageField(pageId: string, field: 'name' | 'seo.title' | 'seo.description', value: string): void {
  commit(
    (draft) => {
      const page = draft.pages.find((p) => p.id === pageId);
      if (!page) return;
      if (field === 'name') page.name = value.slice(0, 80);
      else if (field === 'seo.title') page.seo.title = value.slice(0, 200);
      else page.seo.description = value.slice(0, 400);
    },
    { coalesce: `page:${pageId}:${field}` },
  );
}

export function setPageSlug(pageId: string, raw: string): void {
  const project = activeProject();
  if (!project) return;
  const others = project.pages.filter((p) => p.id !== pageId).map((p) => p.slug);
  const slug = uniqueSlug(slugify(raw || 'page'), others);
  commit(
    (draft) => {
      const page = draft.pages.find((p) => p.id === pageId);
      if (page) page.slug = slug;
    },
    { coalesce: `page-slug:${pageId}` },
  );
}

export function movePage(pageId: string, direction: -1 | 1): void {
  const project = activeProject();
  if (!project) return;
  const index = project.pages.findIndex((p) => p.id === pageId);
  const target = index + direction;
  if (index < 0 || target < 0 || target >= project.pages.length) return;
  commit((draft) => {
    const [item] = draft.pages.splice(index, 1);
    draft.pages.splice(target, 0, item);
  });
  lastCoalesceKey = null;
  toast(direction < 0 ? 'Page moved up.' : 'Page moved down.', 'info');
}

/* ------------------------------------------------------------------ */
/* Studio — theme & settings                                           */
/* ------------------------------------------------------------------ */

export function applyThemePreset(presetId: string): void {
  const preset = getPreset(presetId);
  commit((draft) => {
    draft.theme = { ...deepClone(preset.theme), presetId: preset.id };
  });
  lastCoalesceKey = null;
  toast(`Applied the ${preset.name} palette.`, 'success');
}

export function resetTheme(): void {
  commit((draft) => {
    draft.theme = makeTheme(draft.theme.presetId === 'custom' ? 'midnight' : draft.theme.presetId);
  });
  lastCoalesceKey = null;
}

export function updateThemeColor(key: keyof ThemeColors, value: string): void {
  commit(
    (draft) => {
      draft.theme = { ...draft.theme, presetId: 'custom', colors: { ...draft.theme.colors, [key]: value } };
    },
    { coalesce: `theme-color:${key}` },
  );
}

export function updateThemeField(patch: Partial<Pick<Theme, 'headingFont' | 'bodyFont' | 'radius'>>): void {
  commit(
    (draft) => {
      draft.theme = { ...draft.theme, ...patch, presetId: 'custom' };
    },
    { coalesce: `theme:${Object.keys(patch).join(',')}` },
  );
}

export function updateSetting(key: keyof SiteSettings, value: string): void {
  commit(
    (draft) => {
      draft.settings[key] = value;
    },
    { coalesce: `setting:${key}` },
  );
}

/* ------------------------------------------------------------------ */
/* Preview, export & share                                             */
/* ------------------------------------------------------------------ */

export function openPreview(pageId?: string): void {
  const project = activeProject();
  if (!project) return;
  const target = pageId ?? state.activePageId ?? project.pages[0]?.id;
  if (!target) return;
  setState({ preview: { pageId: target }, mobilePanel: null, modal: null });
}

export function setPreviewPage(pageId: string): void {
  const project = activeProject();
  if (!project || !project.pages.some((p) => p.id === pageId)) return;
  setState({ preview: { pageId } });
}

export function closePreview(): void {
  setState({ preview: null });
}

export async function exportProjectZip(project: Project): Promise<ExportResult> {
  const result = await exportSite(project);
  downloadBlob(result.blob, result.name);
  return result;
}
