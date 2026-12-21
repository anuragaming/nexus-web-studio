import { useEffect, useState } from 'react';
import { findPageBySlug } from '../lib/render';
import { decodeShare } from '../lib/share';
import {
  closeModal,
  importProjectsFromText,
  navigate,
  toast,
  useAppState,
} from '../lib/store';
import type { Device, Project } from '../lib/types';
import { Icon } from './Icon';
import { Modal } from './Modal';
import { PreviewFrame } from './PreviewFrame';
import { DEVICE_WIDTHS } from './ScaledFrame';

const DEVICES: { key: Device; label: string; icon: string }[] = [
  { key: 'desktop', label: 'Desktop', icon: 'monitor' },
  { key: 'tablet', label: 'Tablet', icon: 'tablet' },
  { key: 'mobile', label: 'Mobile', icon: 'smartphone' },
];

export function SharedPreviewModal() {
  const state = useAppState();
  const token = state.modal?.type === 'shared' ? state.modal.token : null;
  const [project, setProject] = useState<Project | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [pageId, setPageId] = useState<string | null>(null);
  const [device, setDevice] = useState<Device>('desktop');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!token) return;
    let alive = true;
    setLoading(true);
    setError(null);
    setProject(null);
    decodeShare(token)
      .then((decoded) => {
        if (!alive) return;
        setProject(decoded);
        setPageId(decoded.pages[0]?.id ?? null);
      })
      .catch((err: unknown) => {
        if (alive) setError(err instanceof Error ? err.message : 'This share link could not be opened.');
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [token, attempt]);

  function saveCopy(openStudio: boolean) {
    if (!project) return;
    try {
      const added = importProjectsFromText(JSON.stringify(project));
      const saved = added[0];
      closeModal();
      if (openStudio && saved) {
        navigate({ name: 'studio', projectId: saved.id });
        toast(`Saved “${saved.name}” to your projects and opened it in the studio.`, 'success');
      } else {
        toast(`Saved “${saved?.name ?? project.name}” to your projects.`, 'success');
      }
    } catch (err) {
      toast(err instanceof Error ? err.message : 'The shared project could not be saved.', 'error');
    }
  }

  const page = project ? (project.pages.find((p) => p.id === pageId) ?? project.pages[0] ?? null) : null;
  const brand = project ? project.settings.brandName.trim() || project.name : '';

  return (
    <Modal
      title={project ? `Shared site · ${brand}` : 'Shared site preview'}
      subtitle="This project arrived as a self-contained link. Preview it below, then save a copy to edit it in your own studio."
      onClose={closeModal}
      size="xl"
      className="shared-modal"
      footer={
        <>
          <button type="button" className="btn btn-ghost btn-left" onClick={closeModal}>
            Close
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => saveCopy(false)} disabled={!project}>
            <Icon name="copy" size={15} /> Save a copy
          </button>
          <button type="button" className="btn btn-primary" onClick={() => saveCopy(true)} disabled={!project}>
            <Icon name="pen" size={15} /> Save &amp; open in studio
          </button>
        </>
      }
    >
      <div className="shared-preview">
        {loading && (
          <div className="export-loading" role="status">
            <Icon name="loader" size={22} className="spin" />
            <div>
              <strong>Unpacking the shared project…</strong>
              <p>Decoding pages, theme and images directly in your browser.</p>
            </div>
          </div>
        )}

        {error && (
          <div className="shared-error" role="alert">
            <span className="shared-error-icon" aria-hidden="true">
              <Icon name="alert-triangle" size={26} />
            </span>
            <strong>We couldn’t open this link</strong>
            <p>{error}</p>
            <div className="shared-error-actions">
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setAttempt((n) => n + 1)}>
                <Icon name="refresh" size={14} /> Try again
              </button>
              <button type="button" className="btn btn-ghost btn-sm" onClick={closeModal}>
                Back to NEXUS
              </button>
            </div>
          </div>
        )}

        {project && page && !loading && (
          <>
            <div className="shared-toolbar">
              <div className="shared-pages" role="tablist" aria-label="Shared site pages">
                {project.pages.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    role="tab"
                    aria-selected={p.id === page.id}
                    className={`preview-page-tab ${p.id === page.id ? 'is-active' : ''}`}
                    onClick={() => setPageId(p.id)}
                  >
                    {p.name}
                  </button>
                ))}
              </div>
              <div className="device-switch" role="group" aria-label="Preview device">
                {DEVICES.map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    className={`device-btn ${device === item.key ? 'is-active' : ''}`}
                    onClick={() => setDevice(item.key)}
                    aria-pressed={device === item.key}
                    title={`${item.label} · ${DEVICE_WIDTHS[item.key]}px`}
                  >
                    <Icon name={item.icon} size={15} />
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="shared-stage">
              <div className="shared-frame">
                <PreviewFrame
                  key={`${project.id}:${page.id}`}
                  project={project}
                  page={page}
                  width={DEVICE_WIDTHS[device]}
                  title={`Shared preview: ${page.name}`}
                  onEscape={closeModal}
                  onNavigate={(slug) => {
                    const target = findPageBySlug(project, slug);
                    if (target) setPageId(target.id);
                  }}
                />
              </div>
            </div>
            <p className="shared-note">
              <Icon name="info" size={14} /> Links, mobile navigation and contact forms work in this preview. Saving a copy
              gives you a fully editable project in this browser.
            </p>
          </>
        )}
      </div>
    </Modal>
  );
}
