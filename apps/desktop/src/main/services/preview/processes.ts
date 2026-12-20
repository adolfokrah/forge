import { createInterface } from 'readline'
import type { PreviewStatus } from '@shared/models'
import { spawnTool as spawn } from '../../lib/spawn'
import { groupOptions, killTree, shellCommand } from '../../lib/platform'
import { getUserEnv } from '../agents/shell-env'
import { forget, remember } from './leftovers'
import { emit } from '../../lib/events'
import { localAddressIn, log, waitForAddress } from './dev-server'
import { freePort, withPort } from './port'
import { inProjectSandbox } from './project-sandbox'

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
 * Starts one of the project's processes (once). It counts as running once it answers on
 * $PORT or at the address it prints; `waitForPort` false: a process that may serve nothing
 * (a worker) counts as running after a short wait even without an address.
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
  const line = withPort(command, port)
  const [bin, args] = await inProjectSandbox(projectId, dir, ...shellCommand(line))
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
  log(projectId, `$ ${line}`, name)
  let heard: string | null = null
  for (const stream of [proc.stdout, proc.stderr]) {
    if (stream)
      createInterface({ input: stream }).on('line', (line) => {
        log(projectId, line, name)
        heard ??= localAddressIn(line)
      })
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
  const own = `http://127.0.0.1:${port}/`
  const found = await waitForAddress(
    [own],
    () => heard,
    () => alive,
    waitForPort ? 120_000 : 15_000
  )
  emit('preview:processes', { projectId })
  if (mine.get(name) === me)
    me.status = found
      ? { state: 'running', url: found === own ? `http://localhost:${port}/` : found }
      : alive && !waitForPort
        ? { state: 'running', url: '' }
        : { state: 'failed', message: `${name} did not start.` }
  return me.status
}

/** Stops one of the project's processes by name, if it runs. */
export function stopProcess(projectId: string, name: string): void {
  const p = running.get(projectId)?.get(name)
  if (!p) return
  running.get(projectId)?.delete(name)
  p.stop()
  emit('preview:processes', { projectId })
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
