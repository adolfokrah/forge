import { unwrap } from '@renderer/lib/query'

// The project's images and videos, shown in the chat: the AI's own (.forge/generated)
// and any it shows with markdown.

/** Where the window loads one from (main serves it, see media/protocol.ts). */
export const mediaUrl = (projectId: string, path: string): string =>
  `forge-media://${projectId}/${path.split('/').map(encodeURIComponent).join('/')}`

/** Opens one in the computer's own viewer. */
export function openMedia(projectId: string, path: string): Promise<null> {
  return unwrap(window.forge.files.openMedia(projectId, path))
}

/**
 * The bytes behind a forge-media: URL, read through main (the page can't fetch that scheme).
 * Null for any other URL, or when it can't be read.
 */
export async function mediaBytes(src: string): Promise<ArrayBuffer | null> {
  const m = src.match(/^forge-media:\/\/([^/]+)\/(.+)$/)
  if (!m) return null
  const path = m[2].split('/').map(decodeURIComponent).join('/')
  const res = await window.forge.files.readMedia(m[1], path)
  if (!res.success) return null
  const bytes = res.data
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer
}
