import { watch, type FSWatcher } from 'fs'
import { emit } from '../../lib/events'
import { mkdirInProject } from '../files/safe-write'
import { MOTION_DIR } from './paths'

// Watching a project's videos folder, so videos the AI makes or changes show up at once.

const watchers = new Map<string, FSWatcher>()

/** Starts watching the project's .forge/motion folder (once). */
export function watchVideos(projectId: string, root: string): void {
  if (watchers.has(projectId)) return
  void (async () => {
    const dir = await mkdirInProject(root, MOTION_DIR).catch(() => null)
    if (!dir || watchers.has(projectId)) return
    let timer: NodeJS.Timeout | null = null
    try {
      // Recursive: a new video is a new folder, and its index.html lands inside it.
      const w = watch(dir, { recursive: true }, (_event, file) => {
        // The editor's own history and render scratch files change all the time.
        if (file && /(^|[\\/])\.hyperframes([\\/]|$)/.test(String(file))) return
        if (timer) return
        timer = setTimeout(() => {
          timer = null
          emit('motion:videos-changed', { projectId })
        }, 400)
      })
      w.on('error', () => {
        w.close()
        watchers.delete(projectId)
      })
      watchers.set(projectId, w)
    } catch {
      // Watching isn't possible here: the list still updates when Motion is opened.
    }
  })()
}

/** Stops every watcher (Forge is quitting). */
export function unwatchVideos(): void {
  for (const w of watchers.values()) w.close()
  watchers.clear()
}
