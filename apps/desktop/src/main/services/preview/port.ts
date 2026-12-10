import { readFile } from 'fs/promises'
import { createConnection, createServer } from 'net'
import { join } from 'path'

// Which port a project's preview runs on. A project that names its own port (in its Vite
// config, its dev script or its .env) gets that port, and a plain Vite or Next.js project
// gets its tool's usual one, so its address stays the same between runs. Only when that
// port is taken (another app, or another of Forge's previews) does Forge pick a free one.

const VITE_CONFIGS = [
  'vite.config.ts',
  'vite.config.mts',
  'vite.config.js',
  'vite.config.mjs',
  'vite.config.cjs'
]
const ENV_FILES = ['.env.local', '.env.development.local', '.env.development', '.env']

function valid(n: number): number | null {
  return Number.isInteger(n) && n >= 1024 && n <= 65535 ? n : null
}

async function read(path: string): Promise<string | null> {
  try {
    return await readFile(path, 'utf-8')
  } catch {
    return null
  }
}

/** The port the project asks for, or its tool's usual port; null when there's no telling. */
export async function projectPort(dir: string): Promise<number | null> {
  let viteConfig = false
  for (const name of VITE_CONFIGS) {
    const text = await read(join(dir, name))
    if (text !== null) viteConfig = true
    const m = text?.match(/\bport\s*:\s*(\d{2,5})\b/)
    if (m) return valid(Number(m[1]))
  }
  let pkg: {
    scripts?: Record<string, unknown>
    dependencies?: Record<string, unknown>
    devDependencies?: Record<string, unknown>
  } = {}
  try {
    pkg = JSON.parse((await read(join(dir, 'package.json'))) ?? '{}')
  } catch {
    // An unreadable package.json just means no hints from it.
  }
  const dev = typeof pkg.scripts?.['dev'] === 'string' ? (pkg.scripts['dev'] as string) : ''
  const flag = dev.match(/(?:--port[=\s]+|\s-p\s+)(\d{2,5})\b/)
  if (flag) return valid(Number(flag[1]))
  for (const name of ENV_FILES) {
    const m = (await read(join(dir, name)))?.match(/^\s*PORT\s*=\s*["']?(\d{2,5})["']?\s*$/m)
    if (m) return valid(Number(m[1]))
  }
  const deps = { ...pkg.dependencies, ...pkg.devDependencies }
  if ('next' in deps) return 3000
  if ('vite' in deps || viteConfig) return 5173
  return null
}

/** Something already answers on this port (on IPv4 or IPv6 loopback). */
function answers(port: number, host: string): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = createConnection({ port, host })
    const done = (yes: boolean): void => {
      socket.destroy()
      resolve(yes)
    }
    socket.setTimeout(400, () => done(false))
    socket.once('connect', () => done(true))
    socket.once('error', () => done(false))
  })
}

/** We can listen on it ourselves. */
function canListen(port: number): Promise<boolean> {
  return new Promise((resolve) => {
    const srv = createServer()
    srv.unref()
    srv.once('error', () => resolve(false))
    srv.listen(port, '127.0.0.1', () => srv.close(() => resolve(true)))
  })
}

export async function portIsFree(port: number): Promise<boolean> {
  if ((await answers(port, '127.0.0.1')) || (await answers(port, '::1'))) return false
  return canListen(port)
}

/** Asks the OS for a free port on 127.0.0.1 (never exposed to the network). */
export function freePort(): Promise<number> {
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

/** The project's own port when it's free and not used by another Forge preview; otherwise any free one. */
export async function choosePort(dir: string, taken: Set<number>): Promise<number> {
  const wanted = await projectPort(dir)
  if (wanted && !taken.has(wanted) && (await portIsFree(wanted))) return wanted
  return freePort()
}

/**
 * Start files say `$PORT` (and sometimes `$HOST`). Windows' cmd.exe doesn't expand those,
 * so Forge fills them in itself, the same on every system.
 */
export function withPort(command: string, port: number): string {
  return command
    .replace(/\$\{PORT\}|\$PORT\b|%PORT%/g, String(port))
    .replace(/\$\{HOST\}|\$HOST\b|%HOST%/g, '127.0.0.1')
}
