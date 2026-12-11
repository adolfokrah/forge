import { watch, type FSWatcher } from 'fs'
import { lstat } from 'fs/promises'
import { emit } from '../../lib/events'
import { mkdirInProject } from '../files/safe-write'
import { COMPONENTS_DIR } from './components'
import { ARRANGE_DIR, FRAMES_DIR } from './paths'

// Watching for frames the AI writes.

const watchers = new Map<string, FSWatcher>()

export function watchFrames(projectId: string, dir: string): void {
  watchFolder(projectId, dir, FRAMES_DIR)
  watchFolder(`${projectId}:arrange`, dir, ARRANGE_DIR, projectId)
  watchFolder(`${projectId}:components`, dir, COMPONENTS_DIR, projectId)
}

function watchFolder(key: string, dir: string, folder: string, projectId = key): void {
  if (watchers.has(key)) return
  void (async () => {
    const path = await mkdirInProject(dir, folder).catch(() => null)
    if (!path || watchers.has(key)) return
    if ((await lstat(path).catch(() => null))?.isSymbolicLink()) return
    let timer: NodeJS.Timeout | null = null
    try {
      const w = watch(path, () => {
        if (timer) return
        timer = setTimeout(() => {
          timer = null
          emit('artifacts:changed', { projectId })
        }, 250)
      })
      w.on('error', () => {
        w.close()
        watchers.delete(key)
      })
      watchers.set(key, w)
    } catch {
      // Watching isn't possible here: the board still updates when it's opened.
    }
  })()
}

export function unwatchArtifacts(): void {
  for (const w of watchers.values()) w.close()
  watchers.clear()
}
