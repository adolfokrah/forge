import { homedir } from 'os'
import { join, delimiter } from 'path'
import { access, constants } from 'fs/promises'
import { run } from '../../lib/process'
import { IS_WIN } from '../../lib/platform'

// Apps opened from Finder or the Dock do not inherit the user's terminal PATH,
// so `claude` and `codex` would not be found. Ask the login shell once instead.

const FALLBACK_DIRS = IS_WIN
  ? [
      // Claude Code's native installer, npm's global folder, and common install places.
      join(homedir(), '.local', 'bin'),
      join(process.env.APPDATA ?? join(homedir(), 'AppData', 'Roaming'), 'npm'),
      join(
        process.env.LOCALAPPDATA ?? join(homedir(), 'AppData', 'Local'),
        'Programs',
        'Git',
        'cmd'
      ),
      join(process.env.ProgramFiles ?? 'C:\\Program Files', 'Git', 'cmd'),
      join(process.env.ProgramFiles ?? 'C:\\Program Files', 'nodejs')
    ]
  : [
      '/opt/homebrew/bin',
      '/usr/local/bin',
      join(homedir(), '.local/bin'),
      join(homedir(), '.npm-global/bin'),
      join(homedir(), '.bun/bin'),
      join(homedir(), '.volta/bin')
    ]

const MARKER = '__FORGE_PATH__'

let cachedEnv: NodeJS.ProcessEnv | null = null

/** Tools Forge installs for people who don't have them (Node.js, Codex). No admin rights needed. */
export const RUNTIME_DIR = join(homedir(), 'Forge', 'runtime')
// Node's Windows build keeps node.exe at the top of its folder, and npm puts
// global tools straight into the --prefix folder there (bin/ elsewhere).
export const RUNTIME_BINS = IS_WIN
  ? [join(RUNTIME_DIR, 'node'), join(RUNTIME_DIR, 'npm-global')]
  : [join(RUNTIME_DIR, 'node', 'bin'), join(RUNTIME_DIR, 'npm-global', 'bin')]

/** Forget the cached environment, e.g. after Forge installs a tool. */
export function resetUserEnv(): void {
  cachedEnv = null
}

export function mergePath(...paths: (string | undefined)[]): string {
  const seen = new Set<string>()
  for (const p of paths) for (const dir of (p ?? '').split(delimiter)) if (dir) seen.add(dir)
  return [...seen].join(delimiter)
}

export function parseShellPath(stdout: string): string | null {
  const start = stdout.indexOf(MARKER)
  const end = stdout.lastIndexOf(MARKER)
  if (start === -1 || end === start) return null
  return stdout.slice(start + MARKER.length, end).trim() || null
}

async function readLoginShellPath(): Promise<string | null> {
  if (process.platform === 'win32') return null
  const shell = process.env.SHELL || '/bin/zsh'
  // Markers isolate PATH from anything the user's shell profile prints.
  const res = await run(shell, ['-ilc', `printf '${MARKER}%s${MARKER}' "$PATH"`], {
    timeoutMs: 5_000
  })
  return parseShellPath(res.stdout)
}

/** Environment for running the user's CLIs, with their real PATH. Cached after the first call. */
export async function getUserEnv(): Promise<NodeJS.ProcessEnv> {
  if (cachedEnv) return cachedEnv
  const shellPath = await readLoginShellPath().catch(() => null)
  const path = mergePath(
    ...RUNTIME_BINS,
    shellPath ?? undefined,
    pathOf(process.env),
    ...FALLBACK_DIRS
  )
  cachedEnv = { ...process.env, PATH: path }
  // Windows reads "Path"; keep one spelling so child processes see Forge's.
  if (IS_WIN) {
    delete cachedEnv.Path
    cachedEnv.PATH = path
  }
  return cachedEnv
}

/** Finds an executable on the given PATH, like `which` (on Windows, trying .exe, .cmd…). */
export async function which(name: string, env: NodeJS.ProcessEnv): Promise<string | null> {
  const exts = IS_WIN
    ? [
        '',
        ...(env.PATHEXT ?? env.Pathext ?? '.COM;.EXE;.BAT;.CMD')
          .split(';')
          .map((e) => e.toLowerCase())
      ]
    : ['']
  for (const dir of pathOf(env).split(delimiter)) {
    if (!dir) continue
    for (const ext of exts) {
      if (IS_WIN && ext === '' && !/\.[a-z0-9]+$/i.test(name)) continue
      const candidate = join(dir, name + ext)
      try {
        await access(candidate, IS_WIN ? constants.F_OK : constants.X_OK)
        return candidate
      } catch {
        // not here, keep looking
      }
    }
  }
  return null
}

/** PATH from an environment (Windows spells it "Path"). */
const pathOf = (env: NodeJS.ProcessEnv): string => env.PATH ?? env.Path ?? ''
