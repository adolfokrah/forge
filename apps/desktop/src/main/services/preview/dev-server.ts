import { spawnTool as spawn } from '../../lib/spawn'
import { groupOptions, killTree, shellCommand } from '../../lib/platform'
import { createServer } from 'net'
import { createInterface } from 'readline'
import type { PreviewStatus } from '@shared/models'
import { emit } from '../../lib/events'
import { getUserEnv } from '../agents/shell-env'
import { devCommand, findPackageManager } from '../projects/package-manager'
import { forget, remember } from './leftovers'

interface Running {
  stop: () => void
  status: PreviewStatus
}

const servers = new Map<string, Running>()
const LOG_LIMIT = 500
const logs = new Map<string, string[]>()

/** Asks the OS for a free port on 127.0.0.1 (never exposed to the network). */
function freePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const srv = createServer()
    srv.unref()
    srv.on('error', reject)
    srv.listen(0, '127.0.0.1', () => {
      const { port } = srv.address() as { port: number }
      srv.close(() => resolve(port))
    })
  })
}

function setStatus(projectId: string, status: PreviewStatus): void {
  const running = servers.get(projectId)
  if (running) running.status = status
  emit('preview:status', { projectId, status })
}

function log(projectId: string, line: string): void {
  const lines = logs.get(projectId) ?? []
  lines.push(line)
  if (lines.length > LOG_LIMIT) lines.splice(0, lines.length - LOG_LIMIT)
  logs.set(projectId, lines)
  emit('preview:log', { projectId, line })
}

async function waitUntilUp(
  url: string,
  isAlive: () => boolean,
  timeoutMs = 60_000
): Promise<boolean> {
  const end = Date.now() + timeoutMs
  while (Date.now() < end && isAlive()) {
    try {
      const res = await fetch(url)
      if (res.ok) return true
    } catch {
      // not listening yet
    }
    await new Promise((r) => setTimeout(r, 300))
  }
  return false
}

export function previewStatus(projectId: string): PreviewStatus {
  return servers.get(projectId)?.status ?? { state: 'stopped' }
}

export function previewLogs(projectId: string): string[] {
  return logs.get(projectId) ?? []
}

export async function startPreview(
  projectId: string,
  dir: string,
  /** Where .forge/start.json lives (a version preview uses its project's). */
  configDir = dir
): Promise<PreviewStatus> {
  const existing = servers.get(projectId)
  if (existing && existing.status.state !== 'failed') return existing.status

  const env = await getUserEnv()
  const port = await freePort()
  const url = `http://127.0.0.1:${port}/`
  const cmd = await devCommand(configDir, port)
  const pm = cmd.kind === 'vite' ? await findPackageManager(env, dir) : null
  const [bin, args] = pm
    ? [pm.bin, pm.run('dev', cmd.kind === 'vite' ? cmd.args : [])]
    : shellCommand(cmd.kind === 'shell' ? cmd.command : '')

  // Started so that stopping it also stops the dev server's children (see killTree).
  const proc = spawn(bin, args, {
    cwd: dir,
    env: { ...env, PORT: String(port), HOST: '127.0.0.1', BROWSER: 'none' },
    ...groupOptions,
    stdio: 'pipe'
  })
  if (proc.pid) remember(proc.pid, dir)
  const stop = (): void => {
    if (proc.pid) killTree(proc.pid)
    else proc.kill()
  }
  servers.set(projectId, { stop, status: { state: 'starting' } })
  setStatus(projectId, { state: 'starting' })
  log(projectId, pm ? `$ ${pm.name} ${args.join(' ')}` : `$ ${args[1]}`)

  for (const stream of [proc.stdout, proc.stderr]) {
    if (stream) createInterface({ input: stream }).on('line', (line) => log(projectId, line))
  }
  let alive = true
  proc.on('exit', (code) => {
    alive = false
    if (proc.pid) forget(proc.pid)
    if (servers.get(projectId)?.stop !== stop) return
    servers.delete(projectId)
    const s =
      code === 0 || code === null
        ? { state: 'stopped' as const }
        : { state: 'failed' as const, message: 'The preview stopped. Open Logs to see why.' }
    emit('preview:status', { projectId, status: s })
  })

  // Next.js and friends compile on first visit, so give them longer.
  const up = await waitUntilUp(url, () => alive, 120_000)
  const status: PreviewStatus = up
    ? { state: 'running', url }
    : { state: 'failed', message: 'The preview did not start. Open Logs to see why.' }
  if (alive || !up) setStatus(projectId, status)
  return status
}

export function stopPreview(projectId: string): void {
  const running = servers.get(projectId)
  if (!running) return
  servers.delete(projectId)
  running.stop()
}

export function stopAllPreviews(): void {
  for (const id of [...servers.keys()]) stopPreview(id)
}
