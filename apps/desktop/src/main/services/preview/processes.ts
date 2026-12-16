import { createInterface } from 'readline'
import type { PreviewStatus } from '@shared/models'
import { spawnTool as spawn } from '../../lib/spawn'
import { groupOptions, killTree, shellCommand } from '../../lib/platform'
import { getUserEnv } from '../agents/shell-env'
import { forget, remember } from './leftovers'
import { log, waitUntilUp } from './dev-server'
import { freePort, withPort } from './port'

// The project's other processes, beside its website's server: a mobile app (`phone` in
// .forge/start.json) and anything listed under `also` (a worker, a webhook listener).
// Each runs on a port of its own and streams its output to a Logs tab named after it.

/** The Logs tab (and process name) of a mobile app that runs beside a website. */
export const PHONE_PROCESS = 'Mobile app'

interface Running {
  stop: () => void
  status: PreviewStatus
}

/** Running processes by project, then by name. */
const running = new Map<string, Map<string, Running>>()

/** A process's state, or null when the project runs none by that name. */
export function processStatus(projectId: string, name: string): PreviewStatus | null {
  return running.get(projectId)?.get(name)?.status ?? null
}

/**
 * Starts one of the project's processes (once). `waitForPort`: it serves on $PORT, so it
 * counts as running once that answers; otherwise as soon as it starts.
 */
export async function startProcess(
  projectId: string,
  name: string,
  dir: string,
  command: string,
  waitForPort = true
): Promise<PreviewStatus> {
  const mine = running.get(projectId) ?? new Map<string, Running>()
  running.set(projectId, mine)
  const existing = mine.get(name)
  if (existing && existing.status.state !== 'failed') return existing.status
  const env = await getUserEnv()
  const port = await freePort()
  const [bin, args] = shellCommand(withPort(command, port))
  const proc = spawn(bin, args, {
    cwd: dir,
    env: { ...env, PORT: String(port), BROWSER: 'none' },
    ...groupOptions,
    stdio: 'pipe'
  })
  if (proc.pid) remember(proc.pid, dir)
  const stop = (): void => {
    if (proc.pid) killTree(proc.pid)
    else proc.kill()
  }
  const me: Running = { stop, status: { state: 'starting' } }
  mine.set(name, me)
  log(projectId, `$ ${args[1]}`, name)
  for (const stream of [proc.stdout, proc.stderr]) {
    if (stream) createInterface({ input: stream }).on('line', (line) => log(projectId, line, name))
  }
  let alive = true
  proc.on('exit', (code) => {
    alive = false
    if (proc.pid) forget(proc.pid)
    if (mine.get(name) !== me) return
    log(projectId, code ? `It stopped (code ${code}).` : 'It stopped.', name)
    me.status =
      code === 0 || code === null
        ? { state: 'stopped' }
        : { state: 'failed', message: `${name} stopped.` }
  })
  const up = waitForPort
    ? await waitUntilUp(`http://127.0.0.1:${port}/`, () => alive, 120_000)
    : alive
  if (mine.get(name) === me)
    me.status = up
      ? { state: 'running', url: `http://localhost:${port}/` }
      : { state: 'failed', message: `${name} did not start.` }
  return me.status
}

/** Stops every process the project runs beside its website. */
export function stopProcesses(projectId: string): void {
  const mine = running.get(projectId)
  if (!mine) return
  running.delete(projectId)
  for (const p of mine.values()) p.stop()
}

/** Stops every project's processes (Forge is quitting). */
export function stopAllProcesses(): void {
  for (const id of [...running.keys()]) stopProcesses(id)
}
