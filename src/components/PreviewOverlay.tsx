import { useEffect } from 'react';
import { findPageBySlug } from '../lib/render';
import {
  activeProject,
  closePreview,
  openModal,
  setDevice,
  setPreviewPage,
  useAppState,
} from '../lib/store';
import type { Device } from '../lib/types';
import { Icon } from './Icon';
import { Logo } from './Logo';
import { PreviewFrame } from './PreviewFrame';
import { DEVICE_WIDTHS } from './ScaledFrame';

const DEVICES: { key: Device; label: string; icon: string }[] = [
  { key: 'desktop', label: 'Desktop', icon: 'monitor' },
  { key: 'tablet', label: 'Tablet', icon: 'tablet' },
  { key: 'mobile', label: 'Mobile', icon: 'smartphone' },
];

export function PreviewOverlay() {
  const state = useAppState();
  const project = activeProject(state);
  const preview = state.preview;

  useEffect(() => {
    if (!preview) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closePreview();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [preview]);

  if (!project || !preview) return null;
  const page = project.pages.find((p) => p.id === preview.pageId) ?? project.pages[0];
  if (!page) return null;
  const device = DEVICES.find((d) => d.key === state.device) ?? DEVICES[0];

  return (
    <div className="preview-overlay" role="dialog" aria-modal="true" aria-label={`Live preview of ${project.name}`}>
      <header className="preview-topbar">
        <div className="preview-topbar-left">
          <button type="button" className="btn btn-secondary btn-sm" onClick={closePreview}>
            <Icon name="arrow-left" size={15} /> Back to editor
          </button>
          <span className="preview-topbar-brand">
            <Logo compact size="sm" />
            <span className="preview-topbar-title">{project.settings.brandName.trim() || project.name}</span>
            <span className="badge badge-lime">Live preview</span>
          </span>
        </div>

        <div className="preview-topbar-right">
          <div className="device-switch" role="group" aria-label="Preview device">
            {DEVICES.map((item) => (
              <button
                key={item.key}
                type="button"
                className={`device-btn ${state.device === item.key ? 'is-active' : ''}`}
                onClick={() => setDevice(item.key)}
                aria-pressed={state.device === item.key}
                title={`${item.label} · ${DEVICE_WIDTHS[item.key]}px`}
              >
                <Icon name={item.icon} size={15} />
                <span>{item.label}</span>
              </button>
            ))}
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => openModal({ type: 'export' })}>
            <Icon name="download" size={15} /> Export
          </button>
          <button type="button" className="icon-btn" onClick={closePreview} aria-label="Close preview" title="Close preview (Esc)">
            <Icon name="x" size={18} />
          </button>
        </div>
      </header>

      <div className="preview-pages" role="tablist" aria-label="Preview pages">
        {project.pages.map((p) => (
          <button
            key={p.id}
            type="button"
            role="tab"
            aria-selected={p.id === page.id}
            className={`preview-page-tab ${p.id === page.id ? 'is-active' : ''}`}
            onClick={() => setPreviewPage(p.id)}
          >
            {p.name}
          </button>
        ))}
      </div>

      <div className="preview-stage">
        <div className={`preview-device-frame device-${state.device}`}>
          <div className="preview-device-bar">
            <span className="preview-device-dots" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span className="preview-device-url">
              {page.id === project.pages[0]?.id ? 'index.html' : `${page.slug}.html`}
            </span>
            <span className="preview-device-size">
              <Icon name={device.icon} size={13} /> {DEVICE_WIDTHS[state.device]}px
            </span>
          </div>
          <div className="preview-device-body">
            <PreviewFrame
              key={`${project.id}:${page.id}`}
              project={project}
              page={page}
              width={DEVICE_WIDTHS[state.device]}
              title={`Preview: ${page.name}`}
              onEscape={closePreview}
              onNavigate={(slug) => {
                const target = findPageBySlug(project, slug);
                if (target) setPreviewPage(target.id);
              }}
            />
          </div>
        </div>
      </div>

      <div className="preview-hint">
        <Icon name="info" size={14} /> Links, mobile navigation and contact forms work here just like on the exported site.
        <span className="preview-hint-key">Esc</span> to return.
      </div>
    </div>
  );
}
