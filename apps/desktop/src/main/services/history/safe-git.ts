import { mkdir } from 'fs/promises'
import { join } from 'path'
import { run, type RunResult } from '../../lib/process'
import { forgeHome } from '../projects/paths'

// Every git command Forge runs in a project goes through here. A project folder
// (opened from disk, cloned, or edited by the AI) can carry git settings that run
// programs: hooks, fsmonitor, filters, merge drivers. Forge's own commits after each
// reply, syncs and pushes must never run them, so they are switched off for every
// command, and repositories whose own settings would run something else are refused.

const NO_HOOKS = (): string => join(forgeHome(), '.git-no-hooks')

/** Always on: no hooks, no fsmonitor, no ssh or credential helpers, no signing. */
async function baseFlags(): Promise<string[]> {
  // An empty folder works on every platform (/dev/null doesn't on Windows).
  await mkdir(NO_HOOKS(), { recursive: true })
  return [
    ...['-c', `core.hooksPath=${NO_HOOKS()}`],
    ...['-c', 'core.fsmonitor=false'],
    ...['-c', 'core.sshCommand=ssh'],
    // An empty value clears the whole helper list, including the repository's own.
    ...['-c', 'credential.helper='],
    ...['-c', 'commit.gpgSign=false'],
    // Showing signatures would run the repository's chosen gpg program.
    ...['-c', 'log.showSignature=false'],
    ...['-c', 'gpg.program='],
    ...['-c', 'gpg.openpgp.program='],
    ...['-c', 'gpg.x509.program='],
    ...['-c', 'gpg.ssh.program=']
  ]
}

/** Editors, pagers and password prompts come from the environment, which beats config. */
export function safeGitEnv(env: NodeJS.ProcessEnv): NodeJS.ProcessEnv {
  return {
    ...env,
    GIT_EDITOR: ':',
    GIT_SEQUENCE_EDITOR: ':',
    GIT_PAGER: 'cat',
    GIT_ASKPASS: '',
    SSH_ASKPASS: '',
    GIT_TERMINAL_PROMPT: '0'
  }
}

// Settings from the repository's own config (or files it includes) that run a program.
const FILTER = /^filter\.(.+)\.(clean|smudge|process|required)$/
const REFUSED = [
  /^include\.path$/,
  /^includeif\..+\.path$/,
  /^merge\..+\.driver$/,
  /^diff\..+\.(textconv|command)$/,
  /^diff\.external$/,
  /^core\.gitproxy$/,
  /^remote\..+\.(uploadpack|receivepack)$/
]

/**
 * Overrides for the repository's own filters (a filter left empty does nothing).
 * Throws when the repository sets something else that would run a program.
 * Settings from the person's own git config (for example Git LFS) are kept.
 */
export async function repoOverrides(
  bin: string,
  dir: string,
  env: NodeJS.ProcessEnv,
  base: string[]
): Promise<string[]> {
  const res = await run(
    bin,
    [
      ...base,
      'config',
      '--show-scope',
      '--name-only',
      '--get-regexp',
      '^(include|includeif|filter|merge|diff|core|remote)\\.'
    ],
    { cwd: dir, env, timeoutMs: 10_000 }
  )
  const out: string[] = []
  for (const line of res.stdout.split('\n')) {
    const [scope, name] = line.trim().split(/\s+/)
    if (!name || (scope !== 'local' && scope !== 'worktree')) continue
    const key = name.toLowerCase()
    if (REFUSED.some((r) => r.test(key)))
      throw new Error(
        `This project's git settings (${name}) would run another program, so Forge won't use git here.`
      )
    const filter = name.match(FILTER)
    if (filter) out.push('-c', filter[2] === 'required' ? `${name}=false` : `${name}=`)
  }
  return out
}

/** Runs git in a project folder with everything the repository could run switched off. */
export async function safeGit(
  bin: string,
  dir: string,
  args: string[],
  opts: { env: NodeJS.ProcessEnv; timeoutMs?: number }
): Promise<RunResult> {
  const env = safeGitEnv(opts.env)
  const base = await baseFlags()
  let overrides: string[]
  try {
    overrides = await repoOverrides(bin, dir, env, base)
  } catch (e) {
    return { code: 1, stdout: '', stderr: (e as Error).message }
  }
  return run(bin, [...base, ...overrides, ...args], {
    cwd: dir,
    env,
    timeoutMs: opts.timeoutMs ?? 30_000
  })
}
