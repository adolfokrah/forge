import type { ChildProcess } from 'child_process'
import { spawnTool } from '../../lib/spawn'
import { groupOptions, killTree } from '../../lib/platform'
import { freePort } from '../preview/port'
import { ensureMotionRuntime } from './runtime'
import { motionToolEnv } from './tools'
import { MOTION_CLI, videoDir } from './paths'
import { editorUrl, readyUrl } from './editor-url'
import { watchRenders, unwatchRenders } from './render-tags'

// The editor for the video someone has open: the video tool's preview server for that
// video's folder, on a free port on 127.0.0.1 only. One per project; opening another video
// in the same project stops the last one.

interface Running {
  dir: string
  port: number
  proc: ChildProcess
}

const running = new Map<string, Running>()
const READY_TIMEOUT_MS = 45_000

async function waitUntilUp(port: number, proc: ChildProcess): Promise<void> {
  const started = Date.now()
  while (Date.now() - started < READY_TIMEOUT_MS) {
    if (proc.exitCode !== null) throw new Error("The video editor couldn't start.")
    const up = await fetch(readyUrl(port))
      .then((r) => r.ok)
      .catch(() => false)
    if (up) return
    await new Promise((r) => setTimeout(r, 300))
  }
  throw new Error('The video editor took too long to start. Try again.')
}

/** Starts (or reuses) the editor for one of the project's videos and returns its address. */
export async function openEditor(
  projectId: string,
  projectPath: string,
  videoId: string,
  theme: 'light' | 'dark'
): Promise<string> {
  await ensureMotionRuntime()
  const dir = videoDir(projectPath, videoId)
  const current = running.get(projectId)
  if (current && current.dir === dir && current.proc.exitCode === null)
    return editorUrl(current.port, videoId, theme)
  closeEditor(projectId)

  const port = await freePort()
  const env = { ...(await motionToolEnv()), HYPERFRAMES_PREVIEW_HOST: '127.0.0.1' }
  // --force-new: never reuse a server left over from an earlier run (it may be on another port).
  // --foreground: the server is this process, not a detached copy, so closing Forge stops it.
  const proc = spawnTool(
    MOTION_CLI,
    ['preview', dir, '--port', String(port), '--no-open', '--force-new', '--foreground'],
    {
      cwd: dir,
      env,
      stdio: 'pipe',
      ...groupOptions
    }
  )
  // The server's own messages are never shown: they name the tool.
  proc.stdout?.resume()
  proc.stderr?.resume()
  running.set(projectId, { dir, port, proc })
  proc.once('exit', () => {
    if (running.get(projectId)?.proc === proc) running.delete(projectId)
  })
  try {
    await waitUntilUp(port, proc)
  } catch (e) {
    closeEditor(projectId)
    throw e
  }
  watchRenders(projectId, dir)
  return editorUrl(port, videoId, theme)
}

/** The ports Forge's editors are running on. */
export function editorPorts(): number[] {
  return [...running.values()].map((r) => r.port)
}

/** Stops the project's editor, if one is running. */
export function closeEditor(projectId: string): void {
  const current = running.get(projectId)
  if (!current) return
  running.delete(projectId)
  unwatchRenders(projectId)
  if (current.proc.pid) killTree(current.proc.pid)
}

/** Stops every editor (Forge is quitting). */
export function stopAllEditors(): void {
  for (const id of [...running.keys()]) closeEditor(id)
}
