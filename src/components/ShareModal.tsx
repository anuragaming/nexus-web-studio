import { useEffect, useRef, useState } from 'react';
import { copyText } from '../lib/clipboard';
import { buildShareUrl } from '../lib/share';
import { activeProject, closeModal, openModal, toast, useAppState } from '../lib/store';
import { formatBytes } from '../lib/utils';
import { Icon } from './Icon';
import { Modal } from './Modal';

export function ShareModal() {
  const state = useAppState();
  const project = activeProject(state);
  const projectId = project?.id ?? null;
  const [link, setLink] = useState<{ url: string; bytes: number; compressed: boolean } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!projectId) return;
    let alive = true;
    setLoading(true);
    setError(null);
    setLink(null);
    setCopied(false);
    const current = activeProject();
    if (!current) return;
    buildShareUrl(current)
      .then((built) => {
        if (alive) setLink({ url: built.url, bytes: built.bytes, compressed: built.compressed });
      })
      .catch((err: unknown) => {
        if (alive) setError(err instanceof Error ? err.message : 'The share link could not be created.');
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [projectId, attempt]);

  useEffect(
    () => () => {
      if (copyTimer.current) clearTimeout(copyTimer.current);
    },
    [],
  );

  if (!project) return null;

  async function handleCopy() {
    if (!link) return;
    const ok = await copyText(link.url);
    if (ok) {
      setCopied(true);
      toast('Share link copied to clipboard.', 'success');
      if (copyTimer.current) clearTimeout(copyTimer.current);
      copyTimer.current = setTimeout(() => setCopied(false), 2400);
    } else {
      inputRef.current?.focus();
      inputRef.current?.select();
      toast('Could not copy automatically — the link is selected, press Ctrl/⌘ + C.', 'info');
    }
  }

  function handleOpen() {
    if (!link) return;
    window.open(link.url, '_blank', 'noopener,noreferrer');
  }

  const tooLong = link ? link.bytes > 45000 : false;

  return (
    <Modal
      title="Share a preview link"
      subtitle="Your whole project is packed into the link itself — nothing is uploaded to a server."
      onClose={closeModal}
      size="md"
      footer={
        <>
          <button
            type="button"
            className="btn btn-ghost btn-left"
            onClick={() => openModal({ type: 'export' })}
            title="Prefer a file? Export the site as a ZIP archive."
          >
            <Icon name="download" size={15} /> Export ZIP instead
          </button>
          <button type="button" className="btn btn-secondary" onClick={handleOpen} disabled={!link}>
            <Icon name="external-link" size={15} /> Open link
          </button>
          <button type="button" className="btn btn-primary" onClick={() => void handleCopy()} disabled={!link}>
            <Icon name={copied ? 'check' : 'copy'} size={15} /> {copied ? 'Copied!' : 'Copy link'}
          </button>
        </>
      }
    >
      <div className="share-modal">
        {loading && (
          <div className="export-loading" role="status">
            <Icon name="loader" size={22} className="spin" />
            <div>
              <strong>Packing your project into a link…</strong>
              <p>Compressing pages, theme and settings right in your browser.</p>
            </div>
          </div>
        )}

        {error && (
          <div className="export-error" role="alert">
            <Icon name="alert-circle" size={18} />
            <div>
              <strong>Could not create the link</strong>
              <p>{error}</p>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setAttempt((n) => n + 1)}>
                <Icon name="refresh" size={14} /> Try again
              </button>
            </div>
          </div>
        )}

        {link && !loading && (
          <>
            <div className="share-link-row">
              <input
                ref={inputRef}
                className="input share-url"
                readOnly
                value={link.url}
                aria-label="Shareable preview link"
                onFocus={(event) => event.currentTarget.select()}
              />
              <button type="button" className="btn btn-primary" onClick={() => void handleCopy()}>
                <Icon name={copied ? 'check' : 'copy'} size={15} /> {copied ? 'Copied' : 'Copy'}
              </button>
            </div>

            <div className="share-meta">
              <span className="badge badge-lime">{link.compressed ? 'Compressed link' : 'Plain link'}</span>
              <span className="share-size">
                <Icon name="link" size={13} /> {link.bytes.toLocaleString()} characters · {formatBytes(link.bytes)}
              </span>
            </div>

            {tooLong && (
              <div className="export-warning">
                <Icon name="alert-triangle" size={16} />
                <p>
                  This link is very long because the project contains uploaded images. Some chat apps and email clients
                  truncate long URLs — the <strong>Export ZIP</strong> is a safer way to share a site with photos.
                </p>
              </div>
            )}

            <div className="share-steps">
              <div className="share-step">
                <span className="share-step-icon" aria-hidden="true">
                  <Icon name="link" size={16} />
                </span>
                <div>
                  <strong>Anyone with the link can open a live preview</strong>
                  <p>Page navigation, mobile layouts and contact forms work in the shared preview. They can also save a copy into their own browser and keep editing.</p>
                </div>
              </div>
              <div className="share-step">
                <span className="share-step-icon" aria-hidden="true">
                  <Icon name="lock" size={16} />
                </span>
                <div>
                  <strong>Nothing leaves this device</strong>
                  <p>The project is compressed and encoded after the <code>#</code> in the URL. It is never sent to NEXUS or any third party — only share the link with people you trust.</p>
                </div>
              </div>
              <div className="share-step">
                <span className="share-step-icon" aria-hidden="true">
                  <Icon name="globe" size={16} />
                </span>
                <div>
                  <strong>Ready for a real website?</strong>
                  <p>Export the static ZIP and upload it to GitHub Pages, Cloudflare Pages, Netlify Drop or any web host for a permanent public site.</p>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}
