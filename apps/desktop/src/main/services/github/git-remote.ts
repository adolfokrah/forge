import { safeGit } from '../history/safe-git'
import { getUserEnv, which } from '../agents/shell-env'

// Runs git against GitHub with the person's token. The token travels in
// environment variables (GIT_CONFIG_*) for that one command only: it never
// lands in a command line, the repository's config, or a remote URL. Every
// command goes through safeGit, so no hook or filter from the repository can
// run while the token is in the environment.

/** The environment that gives git the token without putting it on a command line. */
export function authEnv(base: NodeJS.ProcessEnv, token: string): NodeJS.ProcessEnv {
  const basic = Buffer.from(`x-access-token:${token}`).toString('base64')
  return {
    ...base,
    GIT_TERMINAL_PROMPT: '0',
    GIT_CONFIG_COUNT: '2',
    GIT_CONFIG_KEY_0: 'credential.helper',
    GIT_CONFIG_VALUE_0: '',
    GIT_CONFIG_KEY_1: 'http.https://github.com/.extraheader',
    GIT_CONFIG_VALUE_1: `AUTHORIZATION: basic ${basic}`
  }
}

export interface GitResult {
  code: number
  stdout: string
  stderr: string
}

/** Runs git in a folder and returns its exit code and output. */
export async function gitRun(
  dir: string,
  args: string[],
  opts: { token?: string; timeoutMs?: number } = {}
): Promise<GitResult> {
  const base = await getUserEnv()
  const bin = await which('git', base)
  if (!bin) throw new Error('Git is not installed.')
  const env = opts.token ? authEnv(base, opts.token) : base
  const author = ['-c', 'user.name=Forge', '-c', 'user.email=forge@localhost']
  return safeGit(bin, dir, [...author, ...args], {
    env,
    timeoutMs: opts.timeoutMs ?? 120_000,
    withToken: !!opts.token
  })
}

/** Like gitRun, but throws a readable error on failure. */
export async function git(
  dir: string,
  args: string[],
  opts: { token?: string; timeoutMs?: number } = {}
): Promise<string> {
  const res = await gitRun(dir, args, opts)
  if (res.code !== 0) throw new Error(friendlyGitError(res.stderr))
  return res.stdout
}

/** A plain-language message for a failed git command. */
export function friendlyGitError(stderr: string): string {
  const s = stderr.toLowerCase()
  if (s.includes('could not resolve host') || s.includes('unable to access'))
    return 'Could not reach GitHub. Check your internet connection.'
  if (s.includes('403') || s.includes('permission') || s.includes('denied'))
    return 'GitHub refused access. Make sure the Forge Desktop app is allowed on this repository.'
  if (s.includes('repository not found'))
    return 'That repository was not found, or Forge is not allowed to use it.'
  if (s.includes('non-fast-forward') || s.includes('fetch first'))
    return 'GitHub has newer changes. Sync first.'
  return stderr.trim().split('\n').pop() || 'Git failed.'
}

/** "https://github.com/acme/site.git" → "acme/site". */
export function parseGitHubRemote(url: string): string | null {
  const m = url
    .trim()
    .match(
      /^(?:https:\/\/github\.com\/|git@github\.com:|ssh:\/\/git@github\.com\/)([\w.-]+)\/([\w.-]+?)(?:\.git)?\/?$/
    )
  return m ? `${m[1]}/${m[2]}` : null
}
