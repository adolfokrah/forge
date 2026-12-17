// The tools an SDK harness's model works with: files and commands, all kept inside the
// project folder. Forge runs them; the model only asks for them.

import { mkdir, readdir, readFile, realpath, stat, writeFile } from 'fs/promises'
import { dirname, isAbsolute, join, relative, resolve, sep } from 'path'
import type { AgentStep } from '../../contract/events'
import type { HarnessHost } from '../../contract/harness'
import type { SdkTool } from './types'

/** Folders never listed or searched: dependencies, builds and git's own. */
const SKIP = new Set(['node_modules', '.git', 'dist', 'build', 'out', '.next', '.forge'])
const MAX_READ = 200_000
const MAX_MATCHES = 100
const COMMAND_TIMEOUT_MS = 10 * 60_000

/** The built-in tools, as the model sees them. */
export const FILE_TOOLS: SdkTool[] = [
  {
    name: 'list_files',
    description: 'List the files and folders in a folder of the project (default: its root).',
    inputSchema: {
      type: 'object',
      properties: { path: { type: 'string', description: 'Folder, relative to the project.' } }
    }
  },
  {
    name: 'read_file',
    description: 'Read a text file in the project.',
    inputSchema: {
      type: 'object',
      properties: { path: { type: 'string' } },
      required: ['path']
    }
  },
  {
    name: 'search',
    description:
      'Search the project’s text files for a regular expression; returns matching lines.',
    inputSchema: {
      type: 'object',
      properties: { pattern: { type: 'string' }, path: { type: 'string' } },
      required: ['pattern']
    }
  },
  {
    name: 'write_file',
    description: 'Create or replace a file in the project with the given content.',
    inputSchema: {
      type: 'object',
      properties: { path: { type: 'string' }, content: { type: 'string' } },
      required: ['path', 'content']
    }
  },
  {
    name: 'edit_file',
    description:
      'Replace one exact piece of text in a project file. `old` must appear exactly once.',
    inputSchema: {
      type: 'object',
      properties: { path: { type: 'string' }, old: { type: 'string' }, new: { type: 'string' } },
      required: ['path', 'old', 'new']
    }
  },
  {
    name: 'run_command',
    description:
      'Run a shell command in the project folder (install packages, run scripts, tests). Returns its output.',
    inputSchema: {
      type: 'object',
      properties: { command: { type: 'string' } },
      required: ['command']
    }
  }
]

/** Tools that only look: the ones a plan may use. */
export const READ_ONLY_TOOLS = new Set(['list_files', 'read_file', 'search'])

/** The project path a tool asked for, or an error when it points outside the project. */
export function projectPath(cwd: string, path: unknown): string {
  const asked = typeof path === 'string' && path.trim() ? path.trim() : '.'
  const full = isAbsolute(asked) ? resolve(asked) : resolve(cwd, asked)
  if (full !== cwd && !full.startsWith(cwd + sep))
    throw new Error('Only files inside the project can be used.')
  return full
}

/**
 * The project path a tool asked for, checked on disk too: a symlink inside the project
 * must not lead outside it. Resolves the nearest part that exists.
 */
async function realProjectPath(cwd: string, path: unknown): Promise<string> {
  const full = projectPath(cwd, path)
  const root = await realpath(cwd)
  let probe = full
  for (;;) {
    try {
      const real = await realpath(probe)
      if (real !== root && !real.startsWith(root + sep))
        throw new Error('Only files inside the project can be used.')
      return full
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code !== 'ENOENT') throw e
      const up = dirname(probe)
      if (up === probe) return full
      probe = up
    }
  }
}

/** How a built-in tool call reads as a step, in plain words. */
export function stepForTool(
  id: string,
  name: string,
  input: Record<string, unknown>,
  cwd: string
): AgentStep {
  const rel = (p: unknown): string =>
    typeof p === 'string' && p.trim()
      ? relative(cwd, projectPath(cwd, p)) || 'the project'
      : 'the project'
  const safe = (f: () => string, fallback: string): string => {
    try {
      return f()
    } catch {
      return fallback
    }
  }
  const step = (label: string, detail: string | null): AgentStep => ({
    id,
    label,
    detail,
    state: 'running'
  })
  switch (name) {
    case 'list_files':
      return step(`Look through ${safe(() => rel(input.path), 'the project')}`, null)
    case 'read_file':
      return step(`Read ${safe(() => rel(input.path), 'a file')}`, String(input.path ?? ''))
    case 'search':
      return step(`Search the project for “${String(input.pattern ?? '')}”`, null)
    case 'write_file':
      return step(`Write ${safe(() => rel(input.path), 'a file')}`, String(input.path ?? ''))
    case 'edit_file':
      return step(`Change ${safe(() => rel(input.path), 'a file')}`, String(input.path ?? ''))
    case 'run_command':
      return step('Run a command', String(input.command ?? ''))
    default:
      return step('Work on the project', null)
  }
}

async function listFiles(dir: string): Promise<string> {
  const entries = await readdir(dir, { withFileTypes: true })
  return entries
    .filter((e) => !SKIP.has(e.name))
    .map((e) => (e.isDirectory() ? `${e.name}/` : e.name))
    .sort()
    .join('\n')
}

async function search(root: string, pattern: string): Promise<string> {
  const re = new RegExp(pattern)
  const found: string[] = []
  const walk = async (dir: string): Promise<void> => {
    for (const e of await readdir(dir, { withFileTypes: true })) {
      if (found.length >= MAX_MATCHES || SKIP.has(e.name)) continue
      const path = join(dir, e.name)
      if (e.isDirectory()) await walk(path)
      else if ((await stat(path)).size <= MAX_READ) {
        const lines = (await readFile(path, 'utf-8')).split('\n')
        lines.forEach((line, i) => {
          if (found.length < MAX_MATCHES && re.test(line))
            found.push(`${relative(root, path)}:${i + 1}: ${line.slice(0, 200)}`)
        })
      }
    }
  }
  await walk(root)
  return found.length ? found.join('\n') : 'No matches.'
}

/** Runs a shell command in the project; resolves with its output and whether it worked. */
function runCommand(
  host: HarnessHost,
  cwd: string,
  command: string,
  env: Record<string, string | undefined>,
  signal: AbortSignal
): Promise<{ ok: boolean; output: string }> {
  const [shell, flag] = process.platform === 'win32' ? ['cmd.exe', '/c'] : ['/bin/sh', '-c']
  return new Promise((done) => {
    const proc = host.spawn(shell, [flag, command], { env, stdio: 'pipe', cwd })
    let output = ''
    const add = (b: Buffer): void => {
      output = (output + b.toString()).slice(-20_000)
    }
    proc.stdout.on('data', add)
    proc.stderr.on('data', add)
    proc.stdin.end()
    const stop = (): void => void proc.kill()
    const timer = setTimeout(stop, COMMAND_TIMEOUT_MS)
    signal.addEventListener('abort', stop, { once: true })
    proc.on('error', (e) => done({ ok: false, output: e.message }))
    proc.on('close', (code) => {
      clearTimeout(timer)
      signal.removeEventListener('abort', stop)
      done({ ok: code === 0, output: output || `(exit code ${code})` })
    })
  })
}

/** Runs one built-in tool. Throws with a plain message when it can't. */
export async function runFileTool(
  name: string,
  input: Record<string, unknown>,
  ctx: {
    cwd: string
    host: HarnessHost
    env: Record<string, string | undefined>
    signal: AbortSignal
  }
): Promise<{ ok: boolean; output: string }> {
  const { cwd } = ctx
  switch (name) {
    case 'list_files':
      return { ok: true, output: await listFiles(await realProjectPath(cwd, input.path)) }
    case 'read_file': {
      const path = await realProjectPath(cwd, input.path)
      const text = await readFile(path, 'utf-8')
      return { ok: true, output: text.length > MAX_READ ? text.slice(0, MAX_READ) : text }
    }
    case 'search':
      return {
        ok: true,
        output: await search(await realProjectPath(cwd, input.path), String(input.pattern))
      }
    case 'write_file': {
      const path = await realProjectPath(cwd, input.path)
      await mkdir(dirname(path), { recursive: true })
      await writeFile(path, String(input.content ?? ''))
      return { ok: true, output: `Wrote ${relative(cwd, path)}.` }
    }
    case 'edit_file': {
      const path = await realProjectPath(cwd, input.path)
      const text = await readFile(path, 'utf-8')
      const old = String(input.old ?? '')
      const count = old ? text.split(old).length - 1 : 0
      if (count !== 1)
        throw new Error(
          count
            ? 'That text appears more than once; include more around it.'
            : 'That text isn’t in the file.'
        )
      await writeFile(path, text.replace(old, String(input.new ?? '')))
      return { ok: true, output: `Changed ${relative(cwd, path)}.` }
    }
    case 'run_command':
      return runCommand(ctx.host, cwd, String(input.command ?? ''), ctx.env, ctx.signal)
    default:
      throw new Error(`There is no tool called ${name}.`)
  }
}
