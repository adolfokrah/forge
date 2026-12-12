import { watch } from 'fs'
import { lstat } from 'fs/promises'
import { sep } from 'path'
import type { GeneratedMedia } from '@shared/models'
import { projectPath } from '../../files/safe-write'
import { mediaKind, newMedia, watchedMedia, type MediaEntry } from './files'

// Watches the project while the AI works, so every image or video it saves (for the
// site, in .forge/generated, anywhere) shows in the chat, wherever it put it.

export interface MediaWatch {
  /** Images and videos written since the run started and not shown yet. */
  scan: () => Promise<GeneratedMedia[]>
  stop: () => void
}

async function entry(projectDir: string, rel: string): Promise<MediaEntry | null> {
  const st = await lstat(await projectPath(projectDir, rel)).catch(() => null)
  return st?.isFile() && st.size > 0 ? { path: rel, mtimeMs: st.mtimeMs } : null
}

export function watchMedia(projectDir: string): MediaWatch {
  const since = Date.now()
  const touched = new Set<string>()
  const shown = new Map<string, number>()
  let watcher: ReturnType<typeof watch> | null = null
  try {
    watcher = watch(projectDir, { recursive: true }, (_event, file) => {
      const rel = file ? watchedMedia(String(file).split(sep).join('/')) : null
      if (rel) touched.add(rel)
    })
    watcher.on('error', () => watcher?.close())
  } catch {
    // No watching on this system: the chat just won't show media on its own.
  }
  // Scans never overlap, so a file shows once.
  let last: Promise<GeneratedMedia[]> = Promise.resolve([])
  return {
    scan: () => {
      last = last.then(async () => {
        const found = await Promise.all([...touched].map((rel) => entry(projectDir, rel)))
        return newMedia(
          shown,
          found.filter((e): e is MediaEntry => e !== null),
          since
        )
      })
      return last
    },
    stop: () => watcher?.close()
  }
}

/**
 * An image or video in the project, on disk (`rel` is project-relative, e.g.
 * `.forge/generated/fox.png` or `public/images/hero.jpg`). Refuses other kinds of file,
 * anything outside the project and links in the way.
 */
export async function mediaFile(projectDir: string, rel: string): Promise<string> {
  if (!mediaKind(rel.split('/').pop() ?? ''))
    throw new Error('That is not an image, video or sound.')
  const file = await projectPath(projectDir, rel)
  if (!(await lstat(file)).isFile()) throw new Error('That is not a file.')
  return file
}
