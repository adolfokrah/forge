import { mkdir, readdir } from 'fs/promises'
import { join } from 'path'
import { createInterface } from 'readline'
import type { ExportQuality, MotionExport } from '@shared/models'
import { emit } from '../../lib/events'
import { spawnTool } from '../../lib/spawn'
import { groupOptions, killTree } from '../../lib/platform'
import { ensureMotionRuntime } from './runtime'
import { motionToolEnv } from './tools'
import { MOTION_CLI, MOTION_DIR, videoDir } from './paths'
import { cleanRenders } from './render-tags'
import { exportFileName, renderPercent } from './export-logic'

// Export: renders the open video to an MP4 in its renders folder (quick or final quality),
// with progress for the Export popover. One export per project at a time.

const running = new Map<string, number>()

function send(projectId: string, state: MotionExport): void {
  emit('motion:export', { projectId, export: state })
}

/** Renders a video to MP4; resolves with the file's path inside the project. */
export async function exportVideo(
  projectId: string,
  projectPath: string,
  videoId: string,
  name: string,
  quality: ExportQuality = 'delivery'
): Promise<string> {
  if (running.has(projectId))
    throw new Error('A video is already exporting. Wait for it to finish.')
  await ensureMotionRuntime()
  const dir = videoDir(projectPath, videoId)
  await mkdir(join(dir, 'renders'), { recursive: true })
  const file = exportFileName(videoId, await readdir(join(dir, 'renders')).catch(() => []))
  send(projectId, { videoId, state: 'running', percent: 0 })
  const proc = spawnTool(
    MOTION_CLI,
    ['render', '--quality', quality, '--output', join('renders', file)],
    { cwd: dir, env: await motionToolEnv(), stdio: 'pipe', ...groupOptions }
  )
  if (proc.pid) running.set(projectId, proc.pid)
  // The tool's own words are never shown (they name it); only the percentage is used.
  for (const stream of [proc.stdout, proc.stderr])
    createInterface({ input: stream }).on('line', (line) => {
      const percent = renderPercent(line)
      if (percent !== null) send(projectId, { videoId, state: 'running', percent })
    })
  const code = await new Promise<number>((resolve) => proc.once('exit', (c) => resolve(c ?? 1)))
  running.delete(projectId)
  if (code !== 0) {
    const error = "The video couldn't be exported. Ask the AI to check it, then try again."
    send(projectId, { videoId, state: 'failed', error })
    throw new Error(error)
  }
  await cleanRenders(dir, name)
  const path = join(MOTION_DIR, videoId, 'renders', file)
  send(projectId, { videoId, state: 'done', file: path })
  return path
}

/** Stops every export (Forge is quitting). */
export function stopAllExports(): void {
  for (const pid of running.values()) killTree(pid)
  running.clear()
}
