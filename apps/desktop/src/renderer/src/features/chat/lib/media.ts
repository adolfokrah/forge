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
