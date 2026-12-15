import type { GeneratedMedia } from '@shared/models'

// Which images and videos in a reply live in the project, and their project paths.

const IMAGE = /\.(png|jpe?g|gif|webp|avif)$/i
const VIDEO = /\.(mp4|webm|mov|m4v)$/i
const AUDIO = /\.(mp3|wav|m4a|ogg|aac|flac)$/i

export function mediaKindOf(path: string): 'image' | 'video' | 'audio' | null {
  if (IMAGE.test(path)) return 'image'
  return VIDEO.test(path) ? 'video' : AUDIO.test(path) ? 'audio' : null
}

/**
 * The project-relative path of a markdown image the AI wrote, or null when it isn't a
 * file in the project. Takes the full path on this computer (inside the project), a
 * path from the project's top (`public/a.png`, `./a.png`), or a site path (`/images/a.png`,
 * served from `public/`).
 */
export function projectMediaPath(src: string, projectDir: string): string | null {
  let path: string
  try {
    path = decodeURI(src.replace(/^file:\/\//, '').split(/[?#]/)[0])
  } catch {
    return null
  }
  if (/^[a-z][a-z0-9+.-]*:/i.test(path) || !mediaKindOf(path)) return null
  const root = projectDir.replace(/\/+$/, '') + '/'
  if (path.startsWith(root)) path = path.slice(root.length)
  else if (path.startsWith('/')) path = `public${path}`
  path = path.replace(/^(\.\/)+/, '')
  if (path.split('/').some((p) => p === '..' || p === '')) return null
  return path
}

const MARKDOWN_IMAGE = /!\[[^\]]*\]\(\s*(?:<([^>]+)>|([^)\s]+))(?:\s+"[^"]*")?\s*\)/g

/** Project files a reply's text already shows with markdown images. */
export function linkedMedia(texts: string[], projectDir: string): Set<string> {
  const paths = new Set<string>()
  for (const text of texts)
    for (const m of text.matchAll(MARKDOWN_IMAGE)) {
      const path = projectMediaPath(m[1] ?? m[2], projectDir)
      if (path) paths.add(path)
    }
  return paths
}

/** Whether the AI made it itself (its own folder), rather than saving it into the site. */
export const isGeneratedMedia = (path: string): boolean => path.startsWith('.forge/generated/')

/** A reply's images and its videos and sounds, each in their own order. */
export function groupMedia(items: GeneratedMedia[]): {
  images: GeneratedMedia[]
  players: GeneratedMedia[]
} {
  return {
    images: items.filter((m) => m.kind === 'image'),
    players: items.filter((m) => m.kind !== 'image')
  }
}

/**
 * How a reply's images show (frame split-chat-media): several in a numbered grid, one
 * the AI made as a large picture, one it saved into the site (often a download) as a row.
 */
export function imageLayout(images: GeneratedMedia[]): 'grid' | 'picture' | 'row' | null {
  if (images.length > 1) return 'grid'
  if (!images.length) return null
  return isGeneratedMedia(images[0].path) ? 'picture' : 'row'
}

const fileName = (path: string): string => path.split('/').pop() ?? path

/** Media files whose name a reply's text mentions ("I used `hero-2.png`"). */
export function mentionedMedia(texts: string[], paths: string[]): Set<string> {
  const all = texts.join('\n')
  return new Set(paths.filter((p) => all.includes(fileName(p))))
}

/**
 * The one image in a grid the reply says it used, or null. Only when the text names
 * exactly one of them; naming several (or none) says nothing about which was picked.
 */
export function usedImage(images: string[], mentioned: Set<string>): string | null {
  if (images.length < 2) return null
  const named = images.filter((p) => mentioned.has(p))
  return named.length === 1 ? named[0] : null
}
