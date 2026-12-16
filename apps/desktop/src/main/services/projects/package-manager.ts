import { access, readFile } from 'fs/promises'
import { join, dirname } from 'path'
import { which } from '../agents/shell-env'

export interface PackageManager {
  name: 'pnpm' | 'npm' | 'yarn' | 'bun'
  bin: string
  /** Extra args before the package manager's own (e.g. `corepack yarn …`). */
  prefix: string[]
  install: string[]
  /** Runs a package.json script. */
  run: (script: string, args: string[]) => string[]
}

const exists = (p: string): Promise<boolean> =>
  access(p).then(
    () => true,
    () => false
  )

async function lockfileIn(dir: string): Promise<PackageManager['name'] | null> {
  if (await exists(join(dir, 'pnpm-lock.yaml'))) return 'pnpm'
  if (await exists(join(dir, 'yarn.lock'))) return 'yarn'
  if ((await exists(join(dir, 'bun.lock'))) || (await exists(join(dir, 'bun.lockb')))) return 'bun'
  if (await exists(join(dir, 'package-lock.json'))) return 'npm'
  return null
}

/**
 * Which tool the project was made with, judged by its lockfile. An app inside a
 * monorepo has none of its own, so the folders above are checked up to the repo root.
 */
export async function lockfileManager(dir: string): Promise<PackageManager['name'] | null> {
  for (let at = dir, i = 0; i < 8; i++) {
    const found = await lockfileIn(at)
    if (found) return found
    const up = dirname(at)
    if (up === at || (await exists(join(at, '.git')))) return null
    at = up
  }
  return null
}

function make(name: PackageManager['name'], bin: string, prefix: string[] = []): PackageManager {
  switch (name) {
    case 'pnpm':
      return {
        name,
        bin,
        prefix,
        install: [...prefix, 'install', '--prefer-offline'],
        run: (s, a) => [...prefix, 'run', s, ...a]
      }
    case 'yarn':
      return {
        name,
        bin,
        prefix,
        install: [...prefix, 'install'],
        run: (s, a) => [...prefix, 'run', s, ...a]
      }
    case 'bun':
      return {
        name,
        bin,
        prefix,
        install: [...prefix, 'install'],
        run: (s, a) => [...prefix, 'run', s, ...a]
      }
    case 'npm':
      return {
        name,
        bin,
        prefix,
        install: [...prefix, 'install', '--prefer-offline', '--no-audit', '--no-fund'],
        run: (s, a) => [...prefix, 'run', s, ...(a.length ? ['--', ...a] : [])]
      }
  }
}

/**
 * Uses the tool the project was made with, so a project opened from GitHub keeps
 * its exact package versions and no stray lockfile is added to it. New Forge
 * projects (no lockfile yet) use pnpm when present, else npm, which ships with Node.
 */
export async function findPackageManager(
  env: NodeJS.ProcessEnv,
  dir?: string
): Promise<PackageManager> {
  const wanted = dir ? await lockfileManager(dir) : null
  if (wanted && wanted !== 'npm') {
    const bin = await which(wanted, env)
    if (bin) return make(wanted, bin)
    // Yarn and pnpm can come from corepack, which ships with Node.
    const corepack = wanted !== 'bun' ? await which('corepack', env) : null
    if (corepack) return make(wanted, corepack, [wanted])
  }
  if (wanted !== 'npm') {
    const pnpm = await which('pnpm', env)
    if (pnpm && !wanted) return make('pnpm', pnpm)
  }
  const npm = await which('npm', env)
  if (npm) return make('npm', npm)
  throw new Error(
    'Forge needs Node.js to preview sites. Install it from nodejs.org, then try again.'
  )
}

/* ---------- how to start the preview ---------- */

/** Where the AI saves how to start a project it set up (see agent-instructions.md). */
export const START_FILE = '.forge/start.json'

export interface StartConfig {
  /** Shell command that serves the site on 127.0.0.1:$PORT. */
  start: string
  /** Shell command that installs what the project needs. */
  install?: string
  /**
   * A mobile app next to the website: the shell command that serves it (Expo, on $PORT).
   * With it, `start` is the website and both run.
   */
  phone?: string
  /** Other processes to run while previewing (a worker, a webhook listener), by Logs tab name. */
  also?: Record<string, string>
}

export async function readStartConfig(dir: string): Promise<StartConfig | null> {
  try {
    const raw = JSON.parse(await readFile(join(dir, START_FILE), 'utf-8')) as Partial<StartConfig>
    if (typeof raw.start !== 'string' || !raw.start.trim()) return null
    return {
      start: raw.start.trim(),
      install:
        typeof raw.install === 'string' && raw.install.trim() ? raw.install.trim() : undefined,
      phone: typeof raw.phone === 'string' && raw.phone.trim() ? raw.phone.trim() : undefined,
      also: alsoProcesses(raw.also)
    }
  } catch {
    return null
  }
}

/** At most this many extra processes run beside the website. */
const MAX_ALSO = 6

/** `also` from a start file: short tab names to commands; anything else is left out. */
function alsoProcesses(raw: unknown): Record<string, string> | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined
  const ok = Object.entries(raw as Record<string, unknown>)
    .filter(
      (e): e is [string, string] =>
        /^[\w][\w .:-]{0,29}$/.test(e[0]) &&
        !['Server', 'Mobile app', 'Publish', 'On the phone', 'Live site'].includes(e[0]) &&
        typeof e[1] === 'string' &&
        !!e[1].trim()
    )
    .slice(0, MAX_ALSO)
    .map(([k, v]) => [k, v.trim()])
  return ok.length ? Object.fromEntries(ok) : undefined
}

/** Forge's own projects run Vite; any other project runs the command the AI saved. */
export type DevCommand = { kind: 'shell'; command: string } | { kind: 'vite'; args: string[] }

export async function devCommand(configDir: string, port: number): Promise<DevCommand> {
  const config = await readStartConfig(configDir)
  if (config) return { kind: 'shell', command: config.start }
  return { kind: 'vite', args: ['--host', '127.0.0.1', '--port', String(port), '--strictPort'] }
}
