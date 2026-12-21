import { useCallback, useEffect } from 'react';
import { BLOCK_TYPES } from '../lib/blocks';
import { findPageBySlug } from '../lib/render';
import {
  activePage,
  activeProject,
  canRedo,
  canUndo,
  deleteBlock,
  duplicateBlock,
  getState,
  goDashboard,
  openModal,
  openPreview,
  redo,
  saveNow,
  selectBlock,
  setActivePage,
  setDevice,
  setMobilePanel,
  setStudioTab,
  toast,
  undo,
  updateBlockProp,
  updateProjectMeta,
  useAppState,
  type StudioTab,
} from '../lib/store';
import type { Device } from '../lib/types';
import { BlocksPanel } from './BlocksPanel';
import { Icon } from './Icon';
import { Inspector } from './Inspector';
import { LayersPanel } from './LayersPanel';
import { Logo } from './Logo';
import { PagesPanel } from './PagesPanel';
import { EditorFrame } from './PreviewFrame';
import { DEVICE_WIDTHS } from './ScaledFrame';

const LEFT_TABS: { id: StudioTab; label: string; icon: string }[] = [
  { id: 'blocks', label: 'Blocks', icon: 'blocks' },
  { id: 'layers', label: 'Layers', icon: 'layers' },
  { id: 'pages', label: 'Pages', icon: 'pages' },
];

const DEVICES: { key: Device; label: string; icon: string }[] = [
  { key: 'desktop', label: 'Desktop', icon: 'monitor' },
  { key: 'tablet', label: 'Tablet', icon: 'tablet' },
  { key: 'mobile', label: 'Mobile', icon: 'smartphone' },
];

export function Studio() {
  const state = useAppState();
  const project = activeProject(state);
  const page = activePage(state);

  const handleSelect = useCallback((blockId: string) => {
    selectBlock(blockId);
    setMobilePanel(null);
  }, []);

  const handleNavigate = useCallback((slug: string) => {
    const current = activeProject();
    if (!current) return;
    const target = findPageBySlug(current, slug);
    if (target) setActivePage(target.id);
    else toast('That page could not be found.', 'error');
  }, []);

  const handleInlineEdit = useCallback((blockId: string, path: string, value: string) => {
    selectBlock(blockId);
    updateBlockProp(blockId, path, value, { coalesce: false });
  }, []);

  const handleToast = useCallback((message: string) => {
    toast(message, 'info');
  }, []);

  const handleEscape = useCallback(() => {
    const current = getState();
    if (current.mobilePanel) {
      setMobilePanel(null);
      return;
    }
    if (current.selectedBlockId) selectBlock(null);
  }, []);

  // Keyboard shortcuts (undo/redo, duplicate, delete, save, escape, help).
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing =
        Boolean(target) &&
        (target!.tagName === 'INPUT' ||
          target!.tagName === 'TEXTAREA' ||
          target!.tagName === 'SELECT' ||
          target!.isContentEditable);
      const mod = event.metaKey || event.ctrlKey;
      const key = event.key.toLowerCase();

      if (mod && key === 's') {
        event.preventDefault();
        saveNow(true);
        return;
      }
      if (state.modal || state.preview) return;
      if (mod && key === 'z') {
        if (typing) return;
        event.preventDefault();
        if (event.shiftKey) redo();
        else undo();
        return;
      }
      if (mod && key === 'y') {
        if (typing) return;
        event.preventDefault();
        redo();
        return;
      }
      if (mod && key === 'd') {
        if (typing || !state.selectedBlockId) return;
        event.preventDefault();
        duplicateBlock(state.selectedBlockId);
        return;
      }
      if ((event.key === 'Delete' || event.key === 'Backspace') && !typing && state.selectedBlockId) {
        event.preventDefault();
        deleteBlock(state.selectedBlockId);
        return;
      }
      if (event.key === 'Escape') {
        if (state.mobilePanel) {
          setMobilePanel(null);
          return;
        }
        if (state.selectedBlockId) {
          selectBlock(null);
          return;
        }
        return;
      }
      if (event.key === '?' && !typing) {
        event.preventDefault();
        openModal({ type: 'shortcuts' });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [state.modal, state.preview, state.mobilePanel, state.selectedBlockId]);

  if (!project || !page) return null;

  const pageIndex = project.pages.findIndex((p) => p.id === page.id);
  const device = DEVICES.find((d) => d.key === state.device) ?? DEVICES[0];
  const blockCount = BLOCK_TYPES.length;

  return (
    <div className="studio">
      <header className="studio-topbar">
        <div className="studio-topbar-left">
          <button
            type="button"
            className="icon-btn studio-back"
            onClick={() => goDashboard('projects')}
            aria-label="Back to dashboard"
            title="Back to all projects"
          >
            <Icon name="arrow-left" size={18} />
          </button>
          <Logo compact size="sm" className="studio-logo" />
          <span className="topbar-divider" aria-hidden="true" />
          <input
            className="project-name-input"
            value={project.name}
            maxLength={80}
            aria-label="Project name"
            title="Rename project"
            onChange={(event) => updateProjectMeta(project.id, { name: event.target.value })}
          />
          <div className="history-group" role="group" aria-label="History">
            <button
              type="button"
              className="icon-btn"
              onClick={() => undo()}
              disabled={!canUndo(state)}
              aria-label="Undo"
              title="Undo (Ctrl/⌘ + Z)"
            >
              <Icon name="undo" size={17} />
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={() => redo()}
              disabled={!canRedo(state)}
              aria-label="Redo"
              title="Redo (Ctrl/⌘ + Shift + Z)"
            >
              <Icon name="redo" size={17} />
            </button>
          </div>
        </div>

        <div className="studio-topbar-center">
          <div className="device-switch" role="group" aria-label="Canvas width">
            {DEVICES.map((item) => (
              <button
                key={item.key}
                type="button"
                className={`device-btn ${state.device === item.key ? 'is-active' : ''}`}
                onClick={() => setDevice(item.key)}
                aria-pressed={state.device === item.key}
                aria-label={`${item.label} preview (${DEVICE_WIDTHS[item.key]}px)`}
                title={`${item.label} · ${DEVICE_WIDTHS[item.key]}px`}
              >
                <Icon name={item.icon} size={16} />
              </button>
            ))}
          </div>
        </div>

        <div className="studio-topbar-right">
          <button
            type="button"
            className={`save-pill is-${state.saveState}`}
            onClick={() => saveNow(true)}
            title={state.storageError ?? 'Changes save automatically in this browser. Click to save now.'}
          >
            <Icon
              name={state.saveState === 'error' ? 'alert-circle' : state.saveState === 'saving' ? 'loader' : 'cloud'}
              size={14}
              className={state.saveState === 'saving' ? 'spin' : ''}
            />
            <span>
              {state.saveState === 'saved' ? 'Saved' : state.saveState === 'saving' ? 'Saving…' : 'Not saved'}
            </span>
          </button>

          <button
            type="button"
            className="icon-btn topbar-help"
            onClick={() => openModal({ type: 'shortcuts' })}
            aria-label="Keyboard shortcuts"
            title="Keyboard shortcuts (?)"
          >
            <Icon name="help-circle" size={18} />
          </button>

          <button type="button" className="btn btn-secondary btn-sm topbar-btn" onClick={() => openModal({ type: 'share' })}>
            <Icon name="share" size={15} /> <span className="btn-label">Share</span>
          </button>
          <button type="button" className="btn btn-secondary btn-sm topbar-btn" onClick={() => openPreview()}>
            <Icon name="play" size={15} /> <span className="btn-label">Preview</span>
          </button>
          <button type="button" className="btn btn-primary btn-sm topbar-btn" onClick={() => openModal({ type: 'export' })}>
            <Icon name="download" size={15} /> <span className="btn-label">Export</span>
          </button>
        </div>
      </header>

      <div className="studio-body">
        <aside className={`studio-sidebar studio-sidebar-left ${state.mobilePanel === 'left' ? 'is-open' : ''}`} aria-label="Blocks, layers and pages">
          <div className="sidebar-head">
            <div className="sidebar-tabs" role="tablist" aria-label="Studio panels">
              {LEFT_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={state.studioTab === tab.id}
                  className={`sidebar-tab ${state.studioTab === tab.id ? 'is-active' : ''}`}
                  onClick={() => {
                    setStudioTab(tab.id);
                    setMobilePanel('left');
                  }}
                >
                  <Icon name={tab.icon} size={15} />
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>
            <button
              type="button"
              className="icon-btn drawer-close mobile-only"
              onClick={() => setMobilePanel(null)}
              aria-label="Close panel"
            >
              <Icon name="x" size={17} />
            </button>
          </div>
          <div className="sidebar-body">
            {state.studioTab === 'blocks' && <BlocksPanel />}
            {state.studioTab === 'layers' && <LayersPanel />}
            {state.studioTab === 'pages' && <PagesPanel />}
          </div>
          <div className="sidebar-foot">
            <Icon name="sparkles" size={14} />
            <span>{blockCount} block types · changes save automatically</span>
          </div>
        </aside>

        <main className="studio-canvas">
          <div className="canvas-bar">
            <div className="canvas-bar-left">
              <span className="canvas-page-icon" aria-hidden="true">
                <Icon name={pageIndex === 0 ? 'home' : 'pages'} size={15} />
              </span>
              <strong>{page.name || 'Untitled page'}</strong>
              <span className="canvas-file">{pageIndex === 0 ? 'index.html' : `${page.slug}.html`}</span>
              {pageIndex === 0 && <span className="badge badge-lime">Home</span>}
            </div>
            <div className="canvas-bar-right">
              <span className="canvas-hint">
                <Icon name="pointer" size={13} /> Click to select · Double-click text to edit inline
              </span>
              <span className="canvas-device-label">
                <Icon name={device.icon} size={13} /> {device.label} · {DEVICE_WIDTHS[state.device]}px
              </span>
            </div>
          </div>

          <div className="canvas-stage">
            <div className={`canvas-frame device-${state.device}`}>
              <EditorFrame
                key={`${project.id}:${page.id}`}
                project={project}
                page={page}
                device={state.device}
                selectedBlockId={state.selectedBlockId}
                scrollRequest={state.scrollRequest}
                onSelect={handleSelect}
                onNavigate={handleNavigate}
                onInlineEdit={handleInlineEdit}
                onToast={handleToast}
                onEscape={handleEscape}
              />
            </div>
          </div>

          <div className="canvas-mobile-tools mobile-only">
            <button
              type="button"
              className={`btn btn-secondary btn-sm ${state.mobilePanel === 'left' ? 'is-active' : ''}`}
              onClick={() => setMobilePanel(state.mobilePanel === 'left' ? null : 'left')}
              aria-label="Open blocks, layers and pages panel"
            >
              <Icon name="panel-left" size={16} /> Build
            </button>
            <button
              type="button"
              className={`btn btn-secondary btn-sm ${state.mobilePanel === 'right' ? 'is-active' : ''}`}
              onClick={() => setMobilePanel(state.mobilePanel === 'right' ? null : 'right')}
              aria-label="Open design inspector"
            >
              <Icon name="panel-right" size={16} /> Design
            </button>
          </div>
        </main>

        <Inspector />
      </div>

      {state.mobilePanel && (
        <button
          type="button"
          className="drawer-backdrop mobile-only"
          onClick={() => setMobilePanel(null)}
          aria-label="Close open panel"
          tabIndex={-1}
        />
      )}
    </div>
  );
}
