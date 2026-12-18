import { watch } from 'fs'
import { lstat, open } from 'fs/promises'
import { sep } from 'path'
import type { GeneratedMedia } from '@shared/models'
import { projectPath } from '../../files/safe-write'
import { mediaKind, newMedia, watchedMedia, type MediaEntry } from './files'
import { isRealMedia } from './real-media'
import { joinClaims } from './claims'

// Watches the project while the AI works, so every image or video it saves (for the
// site, in .forge/generated, anywhere) shows in the chat, wherever it put it.

export interface MediaWatch {
  /** Images and videos written since the run started and not shown yet. */
  scan: () => Promise<GeneratedMedia[]>
  /** Files saved as media that aren't (text in a ".png"), since the last call. */
  fakes: () => string[]
  stop: () => void
}

/** The first bytes of a file, to tell real media from text saved under a media name. */
async function head(path: string): Promise<Uint8Array> {
  const file = await open(path, 'r')
  try {
    const buf = Buffer.alloc(64)
    const { bytesRead } = await file.read(buf, 0, 64, 0)
    return Uint8Array.from(buf.subarray(0, bytesRead))
  } finally {
    await file.close()
  }
}

async function entry(projectDir: string, rel: string): Promise<MediaEntry | null> {
  const st = await lstat(await projectPath(projectDir, rel)).catch(() => null)
  return st?.isFile() && st.size > 0 ? { path: rel, mtimeMs: st.mtimeMs } : null
}

export function watchMedia(projectDir: string): MediaWatch {
  const since = Date.now()
  const touched = new Set<string>()
  const shown = new Map<string, number>()
  let fake: string[] = []
  const claims = joinClaims(projectDir)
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
        const entries = found.filter((e): e is MediaEntry => e !== null)
        const fresh = newMedia(shown, entries, since).filter((m) => {
          const at = entries.find((e) => e.path === m.path)?.mtimeMs ?? 0
          return claims.claim(m.path, at)
        })
        // Only real media shows; a fake (text saved as "hero.png") is reported instead.
        const real: GeneratedMedia[] = []
        for (const m of fresh) {
          const bytes = await head(await projectPath(projectDir, m.path)).catch(() => null)
          if (bytes && isRealMedia(m.kind, bytes)) real.push(m)
          else fake.push(m.path)
        }
        return real
      })
      return last
    },
    fakes: () => {
      const out = fake
      fake = []
      return out
    },
    stop: () => {
      watcher?.close()
      claims.leave()
    }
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
