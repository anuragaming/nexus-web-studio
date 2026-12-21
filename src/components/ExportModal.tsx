import { useEffect, useState } from 'react';
import { downloadBlob, exportSite, type ExportResult } from '../lib/export';
import {
  activeProject,
  closeModal,
  exportProjectBackup,
  toast,
  useAppState,
} from '../lib/store';
import { formatBytes } from '../lib/utils';
import { Icon } from './Icon';
import { Modal } from './Modal';

const KIND_META: Record<string, { label: string; icon: string }> = {
  page: { label: 'Page', icon: 'pages' },
  style: { label: 'Styles', icon: 'palette' },
  script: { label: 'Script', icon: 'code' },
  font: { label: 'Font', icon: 'type' },
  doc: { label: 'Docs', icon: 'book' },
  other: { label: 'File', icon: 'folder' },
};

export function ExportModal() {
  const state = useAppState();
  const project = activeProject(state);
  const projectId = project?.id ?? null;
  const [result, setResult] = useState<ExportResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [downloaded, setDownloaded] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!projectId) return;
    let alive = true;
    setLoading(true);
    setError(null);
    setResult(null);
    setDownloaded(false);
    const current = activeProject();
    if (!current) return;
    exportSite(current)
      .then((built) => {
        if (alive) setResult(built);
      })
      .catch((err: unknown) => {
        if (alive) setError(err instanceof Error ? err.message : 'The site could not be packaged. Try again.');
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [projectId, attempt]);

  if (!project) return null;

  const pageCount = project.pages.length;
  const fontCount = result ? result.files.filter((f) => f.kind === 'font').length : 0;

  function handleDownload() {
    if (!result) return;
    downloadBlob(result.blob, result.name);
    setDownloaded(true);
    toast(`Downloaded ${result.name}. Unzip it and upload to any static host.`, 'success');
  }

  return (
    <Modal
      title="Export static site"
      subtitle="A complete, self-contained website ready for any static host — no build step required."
      onClose={closeModal}
      size="lg"
      footer={
        <>
          <button type="button" className="btn btn-ghost btn-left" onClick={() => exportProjectBackup(project.id)}>
            <Icon name="download" size={15} /> JSON backup
          </button>
          <button type="button" className="btn btn-ghost" onClick={closeModal}>
            Close
          </button>
          <button type="button" className="btn btn-primary" onClick={handleDownload} disabled={!result || loading}>
            <Icon name="download" size={16} /> {result ? 'Download site ZIP' : 'Preparing…'}
          </button>
        </>
      }
    >
      <div className="export-modal">
        <div className="export-summary">
          <div className="export-stat">
            <span className="export-stat-icon" aria-hidden="true">
              <Icon name="pages" size={18} />
            </span>
            <div>
              <strong>{pageCount}</strong>
              <span>page{pageCount === 1 ? '' : 's'} + 404</span>
            </div>
          </div>
          <div className="export-stat">
            <span className="export-stat-icon" aria-hidden="true">
              <Icon name="folder" size={18} />
            </span>
            <div>
              <strong>{result ? result.files.length : '—'}</strong>
              <span>files in the archive</span>
            </div>
          </div>
          <div className="export-stat">
            <span className="export-stat-icon" aria-hidden="true">
              <Icon name="download" size={18} />
            </span>
            <div>
              <strong>{result ? formatBytes(result.totalBytes) : '—'}</strong>
              <span>ZIP download</span>
            </div>
          </div>
          <div className="export-stat">
            <span className="export-stat-icon" aria-hidden="true">
              <Icon name="type" size={18} />
            </span>
            <div>
              <strong>{loading ? '—' : fontCount}</strong>
              <span>font{fontCount === 1 ? '' : 's'} bundled</span>
            </div>
          </div>
        </div>

        {loading && (
          <div className="export-loading" role="status">
            <Icon name="loader" size={22} className="spin" />
            <div>
              <strong>Packaging your site…</strong>
              <p>Rendering pages, bundling fonts and compressing assets in your browser.</p>
            </div>
          </div>
        )}

        {error && (
          <div className="export-error" role="alert">
            <Icon name="alert-circle" size={18} />
            <div>
              <strong>Export failed</strong>
              <p>{error}</p>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setAttempt((n) => n + 1)}>
                <Icon name="refresh" size={14} /> Try again
              </button>
            </div>
          </div>
        )}

        {result && !loading && (
          <>
            {result.missingFonts.length > 0 && (
              <div className="export-warning">
                <Icon name="alert-triangle" size={16} />
                <p>
                  <strong>{result.missingFonts.join(' and ')}</strong> could not be loaded, so the exported CSS falls back to
                  system fonts for {result.missingFonts.length === 1 ? 'that family' : 'those families'}. Everything else works
                  normally.
                </p>
              </div>
            )}

            {downloaded && (
              <div className="export-success" role="status">
                <Icon name="check-circle" size={16} />
                <p>
                  <strong>{result.name}</strong> was downloaded. Unzip it, then upload the folder to GitHub Pages, Cloudflare
                  Pages, Netlify Drop or any web server.
                </p>
              </div>
            )}

            <div className="export-files">
              <div className="export-files-head">
                <span>File</span>
                <span>Size</span>
              </div>
              <ul>
                {result.files.map((file) => {
                  const meta = KIND_META[file.kind] ?? KIND_META.other;
                  return (
                    <li key={file.path}>
                      <span className={`file-kind kind-${file.kind}`} aria-hidden="true">
                        <Icon name={meta.icon} size={14} />
                      </span>
                      <code className="file-path">{file.path}</code>
                      <span className="file-kind-label">{meta.label}</span>
                      <span className="file-size">{formatBytes(file.bytes)}</span>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="export-notes">
              <div>
                <Icon name="globe" size={15} />
                <p>
                  <strong>Publish anywhere.</strong> The folder includes <code>index.html</code>, one HTML file per page, shared
                  CSS and JS, bundled open-source fonts, a <code>404.html</code>, <code>.nojekyll</code> and a README.
                </p>
              </div>
              <div>
                <Icon name="shield" size={15} />
                <p>
                  <strong>Private by design.</strong> Exporting happens entirely on this device. Nothing is uploaded, and there
                  are no tracking scripts or external dependencies in the output.
                </p>
              </div>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}
