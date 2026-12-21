import { useEffect, useMemo, useRef, useState } from 'react';
import { buildPageParts, buildPreviewDocument } from '../lib/render';
import type { Device, Page, Project } from '../lib/types';
import { DEVICE_WIDTHS, ScaledFrame } from './ScaledFrame';

interface FrameMessage {
  source?: string;
  type?: string;
  id?: string;
  slug?: string;
  path?: string;
  value?: string;
  message?: string;
}

const INTERACTIVE_SANDBOX = 'allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox allow-modals';

function sendToFrame(frame: HTMLIFrameElement | null, message: Record<string, unknown>): void {
  try {
    frame?.contentWindow?.postMessage({ source: 'nexus-parent', ...message }, '*');
  } catch {
    /* iframe may be mid-navigation */
  }
}

/* ------------------------------------------------------------------ */
/* Static thumbnail                                                    */
/* ------------------------------------------------------------------ */

interface StaticPreviewProps {
  html: string;
  width?: number;
  title: string;
  className?: string;
}

/** Script-free scaled preview used for template and project thumbnails. */
export function StaticPreview({ html, width = 1280, title, className = '' }: StaticPreviewProps) {
  return (
    <ScaledFrame
      html={html}
      width={width}
      interactive={false}
      sandbox=""
      title={title}
      className={`static-preview ${className}`}
    />
  );
}

/* ------------------------------------------------------------------ */
/* Interactive preview                                                 */
/* ------------------------------------------------------------------ */

interface PreviewFrameProps {
  project: Project;
  page: Page;
  width: number;
  title: string;
  onNavigate?: (slug: string) => void;
  onEscape?: () => void;
  className?: string;
}

/** Full interactive preview with working page navigation and forms. */
export function PreviewFrame({ project, page, width, title, onNavigate, onEscape, className = '' }: PreviewFrameProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const onNavigateRef = useRef(onNavigate);
  onNavigateRef.current = onNavigate;
  const onEscapeRef = useRef(onEscape);
  onEscapeRef.current = onEscape;

  const html = useMemo(
    () =>
      buildPreviewDocument(project, page, {
        editable: false,
        bridgeMode: 'preview',
        reveal: true,
      }),
    [project, page],
  );

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.source !== iframeRef.current?.contentWindow) return;
      const data = event.data as FrameMessage | null;
      if (!data || data.source !== 'nexus-frame') return;
      if (data.type === 'navigate' && typeof data.slug === 'string') {
        onNavigateRef.current?.(data.slug);
      } else if (data.type === 'escape') {
        onEscapeRef.current?.();
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  return (
    <ScaledFrame
      html={html}
      width={width}
      interactive
      sandbox={INTERACTIVE_SANDBOX}
      title={title}
      frameRef={iframeRef}
      className={`live-preview ${className}`}
    />
  );
}

/* ------------------------------------------------------------------ */
/* Studio editor canvas                                                */
/* ------------------------------------------------------------------ */

interface EditorFrameProps {
  project: Project;
  page: Page;
  device: Device;
  selectedBlockId: string | null;
  scrollRequest: { id: string; nonce: number } | null;
  onSelect: (blockId: string) => void;
  onNavigate: (slug: string) => void;
  onInlineEdit: (blockId: string, path: string, value: string) => void;
  onToast: (message: string) => void;
  onEscape?: () => void;
}

/**
 * The live editing canvas. The iframe document is built once per page load and
 * then patched through postMessage so typing never reloads or loses scroll
 * position. The bridge inside the iframe reports clicks, navigation and inline
 * text edits back to the studio.
 */
export function EditorFrame({
  project,
  page,
  device,
  selectedBlockId,
  scrollRequest,
  onSelect,
  onNavigate,
  onInlineEdit,
  onToast,
  onEscape,
}: EditorFrameProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [ready, setReady] = useState(false);
  const [initialHtml] = useState(() =>
    buildPreviewDocument(project, page, {
      editable: true,
      selectedBlockId: null,
      bridgeMode: 'editor',
      reveal: false,
    }),
  );

  const callbacksRef = useRef({ onSelect, onNavigate, onInlineEdit, onToast, onEscape });
  callbacksRef.current = { onSelect, onNavigate, onInlineEdit, onToast, onEscape };

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.source !== iframeRef.current?.contentWindow) return;
      const data = event.data as FrameMessage | null;
      if (!data || data.source !== 'nexus-frame') return;
      if (data.type === 'ready') {
        setReady(true);
      } else if (data.type === 'select' && typeof data.id === 'string') {
        callbacksRef.current.onSelect(data.id);
      } else if (data.type === 'navigate' && typeof data.slug === 'string') {
        callbacksRef.current.onNavigate(data.slug);
      } else if (
        data.type === 'inline-edit' &&
        typeof data.id === 'string' &&
        typeof data.path === 'string' &&
        typeof data.value === 'string'
      ) {
        callbacksRef.current.onInlineEdit(data.id, data.path, data.value);
      } else if (data.type === 'toast' && typeof data.message === 'string') {
        callbacksRef.current.onToast(data.message);
      } else if (data.type === 'escape') {
        callbacksRef.current.onEscape?.();
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  // Push every content, theme, settings or selection change into the canvas.
  const lastFontsRef = useRef<string | null>(null);
  useEffect(() => {
    if (!ready) return;
    const parts = buildPageParts(project, page);
    const fontsChanged = lastFontsRef.current !== parts.fonts;
    lastFontsRef.current = parts.fonts;
    sendToFrame(iframeRef.current, {
      type: 'patch',
      css: parts.css,
      ...(fontsChanged ? { fonts: parts.fonts } : {}),
      title: parts.title,
      header: parts.header,
      footer: parts.footer,
      main: parts.main,
      selectedId: selectedBlockId,
    });
  }, [ready, project, page, selectedBlockId]);

  // Keep the outline in sync without re-rendering the page.
  useEffect(() => {
    if (!ready) return;
    sendToFrame(iframeRef.current, { type: 'highlight', id: selectedBlockId });
  }, [ready, selectedBlockId]);

  // Scroll to a block when selected from layers, blocks panel or the audit.
  useEffect(() => {
    if (!ready || !scrollRequest) return;
    sendToFrame(iframeRef.current, { type: 'scroll-to', id: scrollRequest.id });
  }, [ready, scrollRequest]);

  return (
    <ScaledFrame
      html={initialHtml}
      width={DEVICE_WIDTHS[device]}
      interactive
      sandbox={INTERACTIVE_SANDBOX}
      title={`Editing ${page.name} — ${project.name}`}
      frameRef={iframeRef}
      className="editor-frame"
    />
  );
}
