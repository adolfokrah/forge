import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { mkdtemp, rm } from 'fs/promises'
import { tmpdir } from 'os'
import { delimiter, join } from 'path'
import { run } from '../../lib/process'
import { installManaged, type ManagedAgent } from './managed'
import { installAntigravity } from './antigravity/install'
import { installGrok } from './grok/install'
import { installMuse } from './muse/install'
import {
  AGY_VERSION,
  CLAUDE_CODE_VERSION,
  CODEX_VERSION,
  GROK_VERSION,
  MUSE_VERSION,
  OPENCODE_VERSION
} from './pins'
import { parseAuthStatus } from './claude/detect'

// Smoke check for Forge's pinned Claude Code, Codex, Gemini, Grok, Muse and OpenCode on this OS (CI runs it on
// macOS, Windows and Linux, see .github/workflows/agents-smoke.yml): download and verify
// them, then check they start, report not signed in, and Codex's app-server answers.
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

  beforeAll(async () => {
    agents = await temp('agents')
  })

  it('downloads, verifies and unpacks Claude Code', async () => {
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

  it('downloads and starts the pinned Gemini CLI', async () => {
    const antigravity = await installAntigravity(() => {}, fetch, agents)
    const env = cleanEnv({ AGY_CLI_DISABLE_AUTO_UPDATE: 'true' })
    const version = await run(antigravity.bin, ['--version'], { env, timeoutMs: 60_000 })
    expect(version.code).toBe(0)
    expect(version.stdout).toContain(AGY_VERSION)
  })

  it('downloads and starts the pinned Grok, which answers ACP signed out', async () => {
    const grok = await installGrok(() => {}, fetch, agents)
    const env = cleanEnv({ GROK_HOME: await temp('grok'), GROK_DISABLE_AUTOUPDATER: '1' })
    const version = await run(grok.bin, ['--version'], { env, timeoutMs: 60_000 })
    expect(version.code).toBe(0)
    expect(version.stdout).toContain(GROK_VERSION)
    const models = await run(grok.bin, ['models'], { env, timeoutMs: 60_000 })
    expect(models.stdout).toMatch(/not authenticated/i)
    const { AcpClient } = await import('@forge/harness/kits/acp')
    const { spawn } = await import('child_process')
    const acp = new AcpClient(
      spawn(grok.bin, ['agent', '--no-leader', 'stdio'], { env, stdio: 'pipe' }),
      {},
      { name: 'Grok' }
    )
    try {
      const init = await acp.initialize()
      expect(JSON.stringify(init)).toContain('grok.com')
    } finally {
      acp.stop()
    }
  })

  it('downloads and starts the pinned Muse Code, which answers ACP signed out', async () => {
    const muse = await installMuse(() => {}, fetch, agents)
    const env = cleanEnv({ XDG_CONFIG_HOME: await temp('muse'), MUSE_NO_AUTO_UPDATE: '1' })
    const version = await run(muse.bin, ['--version'], { env, timeoutMs: 60_000 })
    expect(version.code).toBe(0)
    expect(version.stdout).toContain(MUSE_VERSION)
    const usage = await run(muse.bin, ['usage'], { env, timeoutMs: 60_000 })
    expect(`${usage.stdout}${usage.stderr}`).toMatch(/not logged in/i)
    const { AcpClient } = await import('@forge/harness/kits/acp')
    const { spawn } = await import('child_process')
    const acp = new AcpClient(
      spawn(muse.bin, ['acp'], { env, stdio: 'pipe' }),
      {},
      { name: 'Muse' }
    )
    try {
      const init = await acp.initialize()
      expect(JSON.stringify(init)).toContain('muse-login')
    } finally {
      acp.stop()
    }
  }, 600_000)

  it('downloads and starts the pinned OpenCode, which answers ACP', async () => {
    const opencode = await installManaged('opencode', () => {}, fetch, agents)
    const env = cleanEnv({
      XDG_CONFIG_HOME: await temp('opencode'),
      OPENCODE_DISABLE_AUTOUPDATE: '1'
    })
    const version = await run(opencode.bin, ['--version'], { env, timeoutMs: 60_000 })
    expect(version.code).toBe(0)
    expect(version.stdout).toContain(OPENCODE_VERSION)
    const { AcpClient } = await import('@forge/harness/kits/acp')
    const { spawn } = await import('child_process')
    const acp = new AcpClient(
      spawn(opencode.bin, ['acp'], { env, stdio: 'pipe' }),
      {},
      { name: 'OpenCode' }
    )
    try {
      const init = await acp.initialize()
      expect(init).toMatchObject({ protocolVersion: 1 })
    } finally {
      acp.stop()
    }
  })
})
