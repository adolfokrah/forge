import type { GeneratedMedia } from '@shared/models'
import { mediaKind } from './files'

// Whether a file the AI saved as media really is one. A model that can't make pictures
// may write its prompt into "hero.png"; the chat must not show that as an image.

const startsWith = (head: Uint8Array, bytes: number[], at = 0): boolean =>
  bytes.every((b, i) => head[at + i] === b)
const ascii = (s: string): number[] => [...s].map((c) => c.charCodeAt(0))

/** Whether the first bytes are a known image format (PNG, JPEG, GIF, WebP, AVIF). */
function isImage(head: Uint8Array): boolean {
  return (
    startsWith(head, [0x89, 0x50, 0x4e, 0x47]) ||
    startsWith(head, [0xff, 0xd8, 0xff]) ||
    startsWith(head, ascii('GIF8')) ||
    (startsWith(head, ascii('RIFF')) && startsWith(head, ascii('WEBP'), 8)) ||
    startsWith(head, ascii('ftyp'), 4)
  )
}

/** Whether the first bytes read as plain text (no binary data at all). */
function isText(head: Uint8Array): boolean {
  if (!head.length) return true
  for (const b of head)
    if (b === 0 || ((b < 0x09 || (b > 0x0d && b < 0x20)) && b !== 0x1b)) return false
  return true
}

/**
 * Whether a saved file of this kind is real media: an image must be a known image format;
 * a video or sound (many formats) only must not be plain text.
 */
export function isRealMedia(kind: GeneratedMedia['kind'], head: Uint8Array): boolean {
  return kind === 'image' ? isImage(head) : !isText(head)
}

/** The step for a fake: "Saved hero.png, but it isn't a real image". */
export function fakeMediaLabel(path: string): string {
  const name = path.split('/').pop() ?? path
  const kind = mediaKind(name)
  const what = kind === 'video' ? 'video' : kind === 'audio' ? 'sound' : 'image'
  return `Saved ${name}, but it isn't a real ${what}`
}
