// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import { projectBackupJson } from './export';
import { loadProjects } from './storage';
import {
  activeBlock,
  activePage,
  activeProject,
  addBlock,
  addPage,
  applyThemePreset,
  canUndo,
  closePreview,
  createBlank,
  createFromTemplate,
  deleteBlock,
  deletePage,
  deleteProject,
  duplicateBlock,
  duplicatePage,
  duplicateProject,
  getState,
  importProjectsFromText,
  moveBlock,
  movePage,
  navigate,
  openPreview,
  parseRoute,
  redo,
  renameBlock,
  reorderBlock,
  resetTheme,
  routeToHash,
  saveNow,
  selectBlock,
  setActivePage,
  setPageSlug,
  setPreviewPage,
  setStudioTab,
  undo,
  updateBlockProp,
  updateBlockStyle,
  updatePageField,
  updateProjectMeta,
  updateSetting,
  updateThemeColor,
  updateThemeField,
} from './store';

describe('hash routing', () => {
  it('round-trips routes', () => {
    expect(parseRoute('#/')).toEqual({ name: 'dashboard', tab: 'projects' });
    expect(parseRoute('#/templates')).toEqual({ name: 'dashboard', tab: 'templates' });
    expect(parseRoute('#/guide')).toEqual({ name: 'dashboard', tab: 'guide' });
    expect(parseRoute('#/studio/prj_abc')).toEqual({ name: 'studio', projectId: 'prj_abc' });
    expect(parseRoute('#/unknown')).toEqual({ name: 'dashboard', tab: 'projects' });
    expect(routeToHash({ name: 'studio', projectId: 'prj_abc' })).toBe('#/studio/prj_abc');
    expect(routeToHash({ name: 'dashboard', tab: 'projects' })).toBe('#/');
    expect(routeToHash({ name: 'dashboard', tab: 'guide' })).toBe('#/guide');
  });
});

describe('studio store', () => {
  it('starts with a seeded starter project', () => {
    const state = getState();
    expect(state.projects.length).toBe(1);
    expect(state.projects[0].name).toBe('Northstar');
    expect(state.route).toEqual({ name: 'dashboard', tab: 'projects' });
  });

  it('creates blank and template projects and persists them', () => {
    const blank = createBlank()!;
    expect(blank).not.toBeNull();
    expect(activeProject()?.id).toBe(blank.id);
    expect(getState().route.name).toBe('studio');
    expect(getState().projects.length).toBe(2);
    expect(activePage()?.blocks).toHaveLength(1);
    saveNow();
    expect(loadProjects().projects.length).toBe(2);

    const bloom = createFromTemplate('bloom')!;
    expect(bloom.pages).toHaveLength(3);
    expect(bloom.name).toBe('Bloom');
    const second = createFromTemplate('bloom')!;
    expect(second.name).toBe('Bloom 2');
    expect(getState().projects.length).toBe(4);
    saveNow();
    expect(loadProjects().projects.length).toBe(4);
  });

  it('adds, edits, duplicates, reorders and deletes blocks with undo/redo', () => {
    createBlank();
    const page = activePage()!;
    const heroId = page.blocks[0].id;

    addBlock('features');
    addBlock('faq');
    expect(activePage()!.blocks.map((b) => b.type)).toEqual(['hero', 'features', 'faq']);
    const faqId = activePage()!.blocks[2].id;
    expect(getState().selectedBlockId).toBe(faqId);
    expect(activeBlock()?.type).toBe('faq');

    selectBlock(heroId);
    updateBlockProp(heroId, 'title', 'Hello world');
    expect(activePage()!.blocks[0].props.title).toBe('Hello world');
    expect(canUndo(getState())).toBe(true);
    undo();
    expect(activePage()!.blocks[0].props.title).not.toBe('Hello world');
    redo();
    expect(activePage()!.blocks[0].props.title).toBe('Hello world');

    updateBlockStyle(heroId, 'background', 'primary');
    expect(activePage()!.blocks[0].style.background).toBe('primary');

    renameBlock(heroId, 'Opening hero');
    expect(activePage()!.blocks[0].name).toBe('Opening hero');

    selectBlock(faqId);
    duplicateBlock(faqId);
    expect(activePage()!.blocks).toHaveLength(4);
    const copy = activePage()!.blocks[3];
    expect(copy.id).not.toBe(faqId);
    expect(copy.type).toBe('faq');

    moveBlock(copy.id, -1);
    expect(activePage()!.blocks.map((b) => b.id).indexOf(copy.id)).toBe(2);

    reorderBlock(0, 3);
    expect(activePage()!.blocks[3].id).toBe(heroId);

    deleteBlock(copy.id);
    expect(activePage()!.blocks.some((b) => b.id === copy.id)).toBe(false);
    undo();
    expect(activePage()!.blocks.some((b) => b.id === copy.id)).toBe(true);
  });

  it('manages pages: add, rename, slug, duplicate, move, delete', () => {
    createBlank();
    const home = activePage()!;
    addPage();
    const project = activeProject()!;
    expect(project.pages).toHaveLength(2);
    const second = project.pages[1];
    expect(second.name).toBe('Page 2');
    expect(second.slug).toBe('page');
    expect(getState().activePageId).toBe(second.id);
    expect(getState().inspectorTab).toBe('page');

    updatePageField(second.id, 'name', 'About us');
    updatePageField(second.id, 'seo.description', 'All about the studio.');
    setPageSlug(second.id, 'About Us & Team!');
    expect(activeProject()!.pages[1].name).toBe('About us');
    expect(activeProject()!.pages[1].slug).toBe('about-us-team');
    expect(activeProject()!.pages[1].seo.description).toBe('All about the studio.');

    setActivePage(second.id);
    addBlock('richText');
    duplicatePage(second.id);
    const afterDup = activeProject()!;
    expect(afterDup.pages).toHaveLength(3);
    const copy = afterDup.pages[2];
    expect(copy.name).toBe('About us copy');
    expect(copy.slug).toBe('about-us-team-copy');
    expect(copy.blocks).toHaveLength(1);
    expect(copy.blocks[0].id).not.toBe(afterDup.pages[1].blocks[0].id);

    movePage(copy.id, -1);
    expect(activeProject()!.pages.map((p) => p.id)).toEqual([home.id, copy.id, second.id]);

    deletePage(copy.id);
    expect(activeProject()!.pages).toHaveLength(2);
    deletePage(second.id);
    expect(activeProject()!.pages).toHaveLength(1);
    // The last remaining page cannot be deleted.
    deletePage(activeProject()!.pages[0].id);
    expect(activeProject()!.pages).toHaveLength(1);
  });

  it('applies theme presets, custom colours, fonts and radius, and resets', () => {
    createBlank();
    applyThemePreset('forest');
    expect(activeProject()!.theme.presetId).toBe('forest');
    const presetColor = activeProject()!.theme.colors.primary;

    updateThemeColor('primary', '#123456');
    expect(activeProject()!.theme.presetId).toBe('custom');
    expect(activeProject()!.theme.colors.primary).toBe('#123456');

    updateThemeField({ headingFont: 'fraunces', radius: 22 });
    expect(activeProject()!.theme.headingFont).toBe('fraunces');
    expect(activeProject()!.theme.radius).toBe(22);

    resetTheme();
    expect(activeProject()!.theme.presetId).toBe('midnight');
    expect(activeProject()!.theme.colors.primary).not.toBe(presetColor);
  });

  it('updates settings, project meta, preview state and selection helpers', () => {
    const blank = createBlank()!;
    updateSetting('brandName', 'Acme Labs');
    updateSetting('footerEmail', 'hi@acme.test');
    expect(activeProject()!.settings.brandName).toBe('Acme Labs');
    expect(activeProject()!.settings.footerEmail).toBe('hi@acme.test');

    updateProjectMeta(blank.id, { name: 'Acme site', description: 'New description' });
    expect(activeProject()!.name).toBe('Acme site');
    expect(getState().projects.find((p) => p.id === blank.id)!.description).toBe('New description');

    addPage();
    const project = activeProject()!;
    openPreview();
    expect(getState().preview?.pageId).toBe(project.pages[1].id);
    setPreviewPage(project.pages[0].id);
    expect(getState().preview?.pageId).toBe(project.pages[0].id);
    closePreview();
    expect(getState().preview).toBeNull();

    setStudioTab('pages');
    expect(getState().studioTab).toBe('pages');
    navigate({ name: 'dashboard', tab: 'guide' });
    expect(getState().route).toEqual({ name: 'dashboard', tab: 'guide' });
    expect(activeProject()).toBeNull();
  });

  it('duplicates, imports and deletes projects safely', () => {
    const blank = createBlank()!;
    const copy = duplicateProject(blank.id)!;
    expect(copy.id).not.toBe(blank.id);
    expect(copy.name).toContain('copy');
    expect(copy.pages[0].id).not.toBe(blank.pages[0].id);
    const before = getState().projects.length;
    expect(before).toBeGreaterThanOrEqual(3);

    const added = importProjectsFromText(projectBackupJson(blank));
    expect(added).toHaveLength(1);
    expect(added[0].id).not.toBe(blank.id);
    expect(added[0].name).not.toBe(blank.name);
    expect(getState().projects.length).toBe(before + 1);

    deleteProject(copy.id);
    expect(getState().projects.some((p) => p.id === copy.id)).toBe(false);
    // Deleting the active project returns to the dashboard.
    deleteProject(blank.id);
    expect(getState().route.name).toBe('dashboard');
    expect(getState().projects.some((p) => p.id === blank.id)).toBe(false);
    saveNow();
    expect(loadProjects().projects.length).toBe(getState().projects.length);
  });
});
