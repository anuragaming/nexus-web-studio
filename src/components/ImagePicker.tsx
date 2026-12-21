import { useRef, useState, type DragEvent } from 'react';
import { ASSET_CATEGORIES, BUILTIN_ASSETS, resolveImage, type AssetCategory } from '../lib/assets';
import { Icon } from './Icon';
import { Modal } from './Modal';

interface ImagePickerProps {
  value: string;
  onChange: (value: string) => void;
  label?: string;
}

type Tab = 'library' | 'upload' | 'url';

async function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.onerror = () => reject(new Error('That file could not be read.'));
    reader.readAsDataURL(file);
  });
}

/** Resize large photos in-browser so projects and share links stay light. */
async function optimiseImage(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Choose an image file (PNG, JPG, WebP, GIF or SVG).');
  }
  if (file.size > 15 * 1024 * 1024) {
    throw new Error('That image is larger than 15 MB. Choose a smaller file.');
  }
  const dataUrl = await readFileAsDataUrl(file);
  if (file.type === 'image/svg+xml' || file.type === 'image/gif') return dataUrl;

  const image = await new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('That image could not be decoded. Try a PNG, JPG or WebP file.'));
    img.src = dataUrl;
  });
  const sourceW = image.naturalWidth || image.width;
  const sourceH = image.naturalHeight || image.height;
  if (!sourceW || !sourceH) return dataUrl;
  const maxDim = 1600;
  const ratio = Math.min(1, maxDim / Math.max(sourceW, sourceH));
  if (ratio === 1 && file.size <= 400 * 1024) return dataUrl;

  const width = Math.max(1, Math.round(sourceW * ratio));
  const height = Math.max(1, Math.round(sourceH * ratio));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return dataUrl;
  ctx.drawImage(image, 0, 0, width, height);
  let optimised = canvas.toDataURL('image/webp', 0.86);
  if (optimised.startsWith('data:image/png') && file.type === 'image/jpeg') {
    optimised = canvas.toDataURL('image/jpeg', 0.86);
  }
  return optimised && optimised.length < dataUrl.length ? optimised : dataUrl;
}

export function ImagePicker({ value, onChange, label = 'Image' }: ImagePickerProps) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<Tab>('library');
  const [category, setCategory] = useState<'All' | AssetCategory>('All');
  const [urlInput, setUrlInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const preview = resolveImage(value);
  const kindLabel = value.startsWith('asset:')
    ? 'Built-in artwork'
    : value.startsWith('data:')
      ? 'Uploaded image'
      : value
        ? 'Linked image URL'
        : 'Library, upload or URL';

  function openPicker() {
    setError(null);
    setUrlInput(value.startsWith('http') ? value : '');
    setTab('library');
    setOpen(true);
  }

  function choose(next: string) {
    onChange(next);
    setOpen(false);
    setError(null);
  }

  async function handleFile(file: File | undefined | null) {
    if (!file) return;
    setError(null);
    setBusy(true);
    try {
      const dataUrl = await optimiseImage(file);
      choose(dataUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'That image could not be processed.');
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  }

  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    const file = event.dataTransfer.files?.[0];
    void handleFile(file);
  }

  function submitUrl() {
    const raw = urlInput.trim();
    if (!raw) {
      setError('Paste an image URL first.');
      return;
    }
    try {
      const url = new URL(raw);
      if (url.protocol !== 'http:' && url.protocol !== 'https:') throw new Error('bad protocol');
      choose(url.href);
    } catch {
      setError('Use a full image URL starting with https:// (for example https://images.example.com/photo.jpg).');
    }
  }

  const visibleAssets = category === 'All' ? BUILTIN_ASSETS : BUILTIN_ASSETS.filter((a) => a.category === category);

  return (
    <div className="image-field">
      <button type="button" className="image-trigger" onClick={openPicker} aria-label={`${label}: ${preview ? 'change' : 'choose'} image`}>
        <span className="image-trigger-preview">
          {preview ? <img src={preview} alt="" /> : <Icon name="image" size={22} />}
        </span>
        <span className="image-trigger-meta">
          <strong>{preview ? 'Change image' : 'Choose image'}</strong>
          <span>{kindLabel}</span>
        </span>
        <Icon name="chevron-right" size={16} />
      </button>
      {value && (
        <button type="button" className="image-clear" onClick={() => onChange('')} aria-label="Remove image" title="Remove image">
          <Icon name="x" size={13} />
        </button>
      )}

      {open && (
        <Modal
          title="Choose an image"
          subtitle="Pick from the built-in library, upload from your device, or link an image URL."
          onClose={() => setOpen(false)}
          size="lg"
          footer={
            <>
              {value && (
                <button type="button" className="btn btn-ghost btn-left" onClick={() => choose('')}>
                  <Icon name="trash" size={15} /> Remove image
                </button>
              )}
              <button type="button" className="btn btn-ghost" onClick={() => setOpen(false)}>
                Cancel
              </button>
            </>
          }
        >
          <div className="picker-tabs" role="tablist" aria-label="Image source">
            {(
              [
                ['library', 'Library', 'grid'],
                ['upload', 'Upload', 'upload'],
                ['url', 'Image URL', 'link'],
              ] as [Tab, string, string][]
            ).map(([id, text, icon]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={tab === id}
                className={`picker-tab ${tab === id ? 'is-active' : ''}`}
                onClick={() => {
                  setTab(id);
                  setError(null);
                }}
              >
                <Icon name={icon} size={15} /> {text}
              </button>
            ))}
          </div>

          {tab === 'library' && (
            <div className="picker-library">
              <div className="picker-chips" role="group" aria-label="Filter library by category">
                {(['All', ...ASSET_CATEGORIES] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={`chip ${category === cat ? 'is-active' : ''}`}
                    onClick={() => setCategory(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <div className="asset-grid">
                {visibleAssets.map((asset) => {
                  const selected = value === `asset:${asset.id}`;
                  return (
                    <button
                      key={asset.id}
                      type="button"
                      className={`asset-card ${selected ? 'is-selected' : ''}`}
                      onClick={() => choose(`asset:${asset.id}`)}
                      aria-label={`Use ${asset.name}`}
                      aria-pressed={selected}
                    >
                      <span className="asset-card-img">
                        <img src={asset.dataUrl} alt="" loading="lazy" />
                      </span>
                      <span className="asset-card-meta">
                        <strong>{asset.name}</strong>
                        <small>{asset.category}</small>
                      </span>
                      {selected && (
                        <span className="asset-card-check" aria-hidden="true">
                          <Icon name="check" size={13} strokeWidth={2.6} />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'upload' && (
            <div className="picker-upload">
              <div
                className={`dropzone ${dragging ? 'is-dragging' : ''} ${busy ? 'is-busy' : ''}`}
                onDragOver={(event) => {
                  event.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={onDrop}
              >
                <span className="dropzone-icon" aria-hidden="true">
                  <Icon name={busy ? 'loader' : 'upload'} size={26} className={busy ? 'spin' : ''} />
                </span>
                <strong>{busy ? 'Optimising your image…' : 'Drop an image here'}</strong>
                <p>PNG, JPG, WebP, GIF or SVG · up to 15 MB. Large photos are resized to 1600px and compressed automatically.</p>
                <button type="button" className="btn btn-secondary" disabled={busy} onClick={() => fileRef.current?.click()}>
                  Choose file
                </button>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="visually-hidden"
                  onChange={(event) => void handleFile(event.target.files?.[0])}
                  aria-label="Upload image file"
                />
              </div>
              <p className="picker-note">
                <Icon name="info" size={14} /> Uploaded images are stored inside your project in this browser and bundled into
                exports. Very large photos make share links long, so compression keeps things fast.
              </p>
            </div>
          )}

          {tab === 'url' && (
            <div className="picker-url">
              <label className="field-label" htmlFor="image-url-input">
                Image URL
              </label>
              <div className="inline-action">
                <input
                  id="image-url-input"
                  className="input"
                  type="url"
                  placeholder="https://images.example.com/photo.jpg"
                  value={urlInput}
                  onChange={(event) => {
                    setUrlInput(event.target.value);
                    setError(null);
                  }}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') {
                      event.preventDefault();
                      submitUrl();
                    }
                  }}
                />
                <button type="button" className="btn btn-primary" onClick={submitUrl}>
                  Use image
                </button>
              </div>
              <p className="picker-note">
                <Icon name="info" size={14} /> The image stays hosted at this address. Make sure it is publicly reachable and that
                you have permission to use it.
              </p>
              {urlInput.trim().startsWith('http') && !error && (
                <div className="picker-url-preview">
                  <img src={urlInput.trim()} alt="URL preview" />
                </div>
              )}
            </div>
          )}

          {error && (
            <p className="picker-error" role="alert">
              <Icon name="alert-circle" size={15} /> {error}
            </p>
          )}
        </Modal>
      )}
    </div>
  );
}
