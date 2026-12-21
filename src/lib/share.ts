import { normalizeProject } from './storage';
import type { Project } from './types';

/**
 * Self-contained share links.
 *
 * A project is serialised to JSON, compressed with the browser-native
 * deflate-raw stream when available (falling back to uncompressed JSON) and
 * encoded as base64url inside the URL hash. Nothing is uploaded anywhere.
 */

const SHARE_HASH_PREFIX = '#share=';
const COMPRESSED_PREFIX = 'z.';
const RAW_PREFIX = 'j.';

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function base64UrlToBytes(token: string): Uint8Array {
  const clean = token.replace(/-/g, '+').replace(/_/g, '/');
  const padded = clean + '==='.slice((clean.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

function hasCompression(): boolean {
  return typeof CompressionStream !== 'undefined' && typeof DecompressionStream !== 'undefined';
}

async function runStream(bytes: Uint8Array, mode: 'compress' | 'decompress'): Promise<Uint8Array> {
  const stream: CompressionStream | DecompressionStream =
    mode === 'compress' ? new CompressionStream('deflate-raw') : new DecompressionStream('deflate-raw');
  const writer = stream.writable.getWriter();
  const writerDone = (async () => {
    try {
      await writer.write(bytes as unknown as BufferSource);
      await writer.close();
    } catch {
      /* The reader below surfaces the real decompression error. */
    }
  })();
  // Read concurrently so back-pressure can never deadlock the transform.
  const reader = stream.readable.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value && value.length) {
      chunks.push(value);
      total += value.length;
    }
  }
  await writerDone;
  const output = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    output.set(chunk, offset);
    offset += chunk.length;
  }
  return output;
}

/** Encode a project into a URL-safe share token. */
export async function encodeShare(project: Project): Promise<string> {
  const json = JSON.stringify(project);
  const raw = new TextEncoder().encode(json);
  if (hasCompression()) {
    try {
      const compressed = await runStream(raw, 'compress');
      return COMPRESSED_PREFIX + bytesToBase64Url(compressed);
    } catch {
      /* fall through to raw JSON */
    }
  }
  return RAW_PREFIX + bytesToBase64Url(raw);
}

/** Decode a share token back into a validated project. */
export async function decodeShare(token: string): Promise<Project> {
  const clean = token.trim();
  if (!clean) throw new Error('This share link is empty.');
  let bytes: Uint8Array;
  try {
    if (clean.startsWith(COMPRESSED_PREFIX)) {
      if (!hasCompression()) {
        throw new Error('This browser cannot decompress shared projects. Open the link in a current browser or ask for a ZIP export.');
      }
      const compressed = base64UrlToBytes(clean.slice(COMPRESSED_PREFIX.length));
      bytes = await runStream(compressed, 'decompress');
    } else if (clean.startsWith(RAW_PREFIX)) {
      bytes = base64UrlToBytes(clean.slice(RAW_PREFIX.length));
    } else {
      // Legacy / hand-crafted tokens: try compressed first, then raw.
      const payload = base64UrlToBytes(clean);
      if (hasCompression()) {
        try {
          bytes = await runStream(payload, 'decompress');
        } catch {
          bytes = payload;
        }
      } else {
        bytes = payload;
      }
    }
    const json = new TextDecoder().decode(bytes);
    const parsed: unknown = JSON.parse(json);
    const candidate =
      parsed && typeof parsed === 'object' && 'project' in (parsed as Record<string, unknown>)
        ? (parsed as Record<string, unknown>).project
        : parsed;
    const project = normalizeProject(candidate);
    if (!project) throw new Error('invalid project');
    return project;
  } catch (error) {
    if (error instanceof Error && /cannot decompress|share link is empty/i.test(error.message)) throw error;
    throw new Error('This share link is damaged or incomplete. Ask the sender to copy the full link again.');
  }
}

/** Build a complete, shareable URL for a project. */
export async function buildShareUrl(project: Project): Promise<{ url: string; token: string; bytes: number; compressed: boolean }> {
  const token = await encodeShare(project);
  const base = `${window.location.origin}${window.location.pathname}${window.location.search}`;
  return {
    url: `${base}${SHARE_HASH_PREFIX}${token}`,
    token,
    bytes: token.length,
    compressed: token.startsWith(COMPRESSED_PREFIX),
  };
}

/** Extract a share token from a location hash, if present. */
export function readShareToken(hash: string): string | null {
  if (!hash.startsWith(SHARE_HASH_PREFIX)) return null;
  const token = hash.slice(SHARE_HASH_PREFIX.length).trim();
  return token || null;
}
