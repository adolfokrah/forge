import { afterAll, describe, expect, it, vi } from 'vitest'
import { mkdtemp, rm } from 'fs/promises'
import { tmpdir } from 'os'
import { delimiter, join } from 'path'
import { run } from '../../lib/process'
import { installManaged, type ManagedAgent } from './managed'
import { CLAUDE_CODE_VERSION, CODEX_VERSION } from './pins'
import { parseAuthStatus } from './claude/detect'

// Smoke check for Forge's pinned Claude Code and Codex on this OS (CI runs it on macOS,
// Windows and Linux, see .github/workflows/agents-smoke.yml): download and verify both,
// then check they start, report not signed in, and Codex's app-server answers.
// Run with `pnpm --filter forge agents:smoke`. Needs the network; no accounts or keys.

vi.mock('electron', () => ({ app: { getVersion: () => 'smoke' } }))

const dirs: string[] = []
async function temp(name: string): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), `forge-smoke-${name}-`))
  dirs.push(dir)
  return dir
}
afterAll(async () => {
  for (const d of dirs) await rm(d, { recursive: true, force: true }).catch(() => {})
})

/** A clean environment: no keys, and config folders nobody has signed in to. */
function cleanEnv(extra: Record<string, string>, agent?: ManagedAgent): NodeJS.ProcessEnv {
  const env: NodeJS.ProcessEnv = { ...process.env, ...extra }
  for (const k of ['ANTHROPIC_API_KEY', 'OPENAI_API_KEY', 'CODEX_API_KEY', 'CLAUDECODE'])
    delete env[k]
  if (agent?.pathDir) env.PATH = `${agent.pathDir}${delimiter}${env.PATH ?? ''}`
  return env
}

describe(`pinned agents on ${process.platform}-${process.arch}`, () => {
  let agents: string

  it('downloads, verifies and unpacks Claude Code', async () => {
    agents = await temp('agents')
    const claude = await installManaged('claude', () => {}, fetch, agents)
    const env = cleanEnv({ CLAUDE_CONFIG_DIR: await temp('claude') })
    const version = await run(claude.bin, ['--version'], { env, timeoutMs: 60_000 })
    expect(version.code).toBe(0)
    expect(version.stdout).toContain(CLAUDE_CODE_VERSION)
    const status = await run(claude.bin, ['auth', 'status', '--json'], { env, timeoutMs: 60_000 })
    expect(parseAuthStatus(status.stdout).loggedIn).toBe(false)
  })

  it('downloads, verifies and unpacks Codex, which answers app-server', async () => {
    const codex = await installManaged('codex', () => {}, fetch, agents)
    const env = cleanEnv({ CODEX_HOME: await temp('codex') }, codex)
    const version = await run(codex.bin, ['--version'], { env, timeoutMs: 60_000 })
    expect(version.code).toBe(0)
    expect(version.stdout).toContain(CODEX_VERSION)
    const status = await run(codex.bin, ['login', 'status'], { env, timeoutMs: 60_000 })
    expect(`${status.stdout}${status.stderr}`).toMatch(/not logged in/i)

    const { CodexAppServer } = await import('./codex/app-server')
    const server = await CodexAppServer.start(codex.bin, env)
    try {
      const account = await server.request<{ account: unknown }>('account/read', {
        refreshToken: false
      })
      expect(account).toHaveProperty('account')
    } finally {
      server.close()
    }
  })
})
