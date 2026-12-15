// A project's favicon, for its tile in the sidebar and Settings. Read from the usual
// places a site keeps one; sent to the window as a data: URL (small files only).
import { readFile, stat } from 'fs/promises'
import { join } from 'path'
import { getProject } from './store'

/** Where sites usually keep their icon, most likely first. */
export const FAVICON_PATHS = [
  'public/favicon.svg',
  'public/favicon.png',
  'public/favicon.ico',
  'public/icon.svg',
  'public/icon.png',
  'public/apple-touch-icon.png',
  'public/logo.svg',
  'public/logo.png',
  'app/favicon.ico',
  'app/icon.svg',
  'app/icon.png',
  'src/app/favicon.ico',
  'src/app/icon.svg',
  'src/app/icon.png',
  'static/favicon.svg',
  'static/favicon.png',
  'static/favicon.ico',
  'favicon.svg',
  'favicon.png',
  'favicon.ico'
]

const TYPES: Record<string, string> = {
  svg: 'image/svg+xml',
  png: 'image/png',
  ico: 'image/x-icon'
}

/** Bigger files aren't favicons worth inlining. */
const MAX_BYTES = 256 * 1024

/** The first favicon found in a folder, as a data: URL, or null when it has none. */
export async function faviconIn(dir: string): Promise<string | null> {
  for (const rel of FAVICON_PATHS) {
    const file = join(dir, rel)
    const info = await stat(file).catch(() => null)
    if (!info?.isFile() || info.size === 0 || info.size > MAX_BYTES) continue
    const type = TYPES[rel.split('.').pop() ?? '']
    const data = await readFile(file)
    return `data:${type};base64,${data.toString('base64')}`
  }
  return null
}

/** A project's favicon (see faviconIn). */
export async function projectFavicon(projectId: string): Promise<string | null> {
  return faviconIn((await getProject(projectId)).path)
}
