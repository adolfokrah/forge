import type { GeneratedMedia } from '@shared/models'

// Which files the AI writes are images or videos the chat shows. Pure: watch.ts watches
// the project during a run and asks these.

/** Where the AI keeps images and videos that aren't for the site. Never committed. */
export const MEDIA_DIR = '.forge/generated'

const IMAGE = new Set(['png', 'jpg', 'jpeg', 'gif', 'webp', 'avif'])
const VIDEO = new Set(['mp4', 'webm', 'mov', 'm4v'])
const AUDIO = new Set(['mp3', 'wav', 'm4a', 'ogg', 'aac', 'flac'])

/** Plain file names only: no hidden or half-written temp files. */
const NAME = /^[\w][\w .()-]{0,150}\.([a-z0-9]{2,5})$/i

/** Folders whose files are never the AI's media: packages, builds, history, attachments. */
const SKIP = new Set(['node_modules', '.git', 'dist', 'build', '.next', '.vite', '.output'])

/** Whether a file is an image, a video or a sound Forge shows, by its name, else null. */
export function mediaKind(name: string): GeneratedMedia['kind'] | null {
  const ext = NAME.exec(name)?.[1]?.toLowerCase()
  if (!ext) return null
  if (IMAGE.has(ext)) return 'image'
  return VIDEO.has(ext) ? 'video' : AUDIO.has(ext) ? 'audio' : null
}

/** The project-relative path of a changed file worth showing, else null. */
export function watchedMedia(rel: string): string | null {
  const parts = rel.split(/[\\/]/)
  if (parts.some((p) => p === '..' || SKIP.has(p))) return null
  if (parts[0] === '.forge' && parts[1] !== 'generated') return null
  return mediaKind(parts[parts.length - 1]) ? parts.join('/') : null
}

/** A media file the AI touched, with when it last changed. */
export interface MediaEntry {
  path: string
  mtimeMs: number
}

/**
 * Files written since the run started (`since`) and not shown yet, oldest first.
 * Updates `shown`, so a file shows again only when it's rewritten.
 */
export function newMedia(
  shown: Map<string, number>,
  entries: MediaEntry[],
  since: number
): GeneratedMedia[] {
  const fresh: (GeneratedMedia & { mtimeMs: number })[] = []
  for (const e of entries) {
    const kind = mediaKind(e.path.split('/').pop() ?? '')
    if (!kind || e.mtimeMs < since || shown.get(e.path) === e.mtimeMs) continue
    shown.set(e.path, e.mtimeMs)
    fresh.push({ path: e.path, kind, mtimeMs: e.mtimeMs })
  }
  return fresh.sort((a, b) => a.mtimeMs - b.mtimeMs).map(({ path, kind }) => ({ path, kind }))
}
