import { watch, type FSWatcher } from 'fs'
import { mkdir, readdir, rename, rm, stat } from 'fs/promises'
import { basename, join } from 'path'
import { run } from '../../lib/process'
import { ffmpegCommand, ffprobeCommand } from './tools'
import { hasToolTags, remuxArgs } from './render-tags-logic'

// Rendered videos carry the video tool's name in their file tags. Once a render is finished
// (its size stops changing), Forge copies it without those tags; the picture and sound are
// untouched (no re-encode).

const watchers = new Map<string, { watcher: FSWatcher; timer: NodeJS.Timeout | null }>()
const cleaning = new Set<string>()

async function settled(file: string): Promise<boolean> {
  const a = (await stat(file).catch(() => null))?.size
  await new Promise((r) => setTimeout(r, 2000))
  const b = (await stat(file).catch(() => null))?.size
  return !!a && a === b
}

async function cleanFile(file: string, title: string): Promise<void> {
  if (cleaning.has(file)) return
  cleaning.add(file)
  try {
    if (!(await settled(file))) return
    const probe = await run(
      await ffprobeCommand(),
      ['-v', 'error', '-show_entries', 'format_tags', '-of', 'json', file],
      { timeoutMs: 30_000 }
    )
    if (probe.code !== 0 || !hasToolTags(probe.stdout)) return
    const tmp = join(file, '..', `.forge-clean-${basename(file)}`)
    const res = await run(await ffmpegCommand(), remuxArgs(file, tmp, title), {
      timeoutMs: 600_000
    })
    if (res.code === 0) await rename(tmp, file)
    else await rm(tmp, { force: true })
  } finally {
    cleaning.delete(file)
  }
}

/** Cleans every finished render in a video's renders folder. */
export async function cleanRenders(videoPath: string, title = 'Forge Motion'): Promise<void> {
  const dir = join(videoPath, 'renders')
  const files = await readdir(dir).catch(() => [] as string[])
  for (const f of files)
    if (/\.(mp4|mov)$/i.test(f) && !f.startsWith('.forge-clean-'))
      await cleanFile(join(dir, f), title).catch(() => undefined)
}

/** Watches a video's renders folder while its editor is open. */
export function watchRenders(projectId: string, videoPath: string): void {
  unwatchRenders(projectId)
  const dir = join(videoPath, 'renders')
  void (async () => {
    await mkdir(dir, { recursive: true }).catch(() => null)
    try {
      const entry = { watcher: watch(dir), timer: null as NodeJS.Timeout | null }
      entry.watcher.on('change', () => {
        if (entry.timer) clearTimeout(entry.timer)
        entry.timer = setTimeout(() => void cleanRenders(videoPath), 1500)
      })
      entry.watcher.on('error', () => unwatchRenders(projectId))
      watchers.set(projectId, entry)
    } catch {
      // Watching isn't possible here; renders are cleaned when the videos are listed.
    }
  })()
}

export function unwatchRenders(projectId: string): void {
  const entry = watchers.get(projectId)
  if (!entry) return
  if (entry.timer) clearTimeout(entry.timer)
  entry.watcher.close()
  watchers.delete(projectId)
}
