import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { AgentStatus } from '@shared/models'

const detectClaude = vi.hoisted(() => vi.fn())
const detectCodex = vi.hoisted(() => vi.fn())
const detectAntigravity = vi.hoisted(() => vi.fn())
const managedDeepSeek = vi.hoisted(() => vi.fn())
const noteClaudeAccount = vi.hoisted(() => vi.fn())

vi.mock('./claude/detect', () => ({ detectClaude }))
vi.mock('./codex/detect', () => ({ detectCodex }))
vi.mock('./antigravity/detect', () => ({ detectAntigravity }))
vi.mock('./deepseek/install', () => ({ managedDeepSeek }))
vi.mock('./deepseek/signin', () => ({ accountSignedIn: vi.fn(async () => true) }))
vi.mock('./account-switch', () => ({ noteClaudeAccount }))
vi.mock('./shell-env', () => ({
  getUserEnv: vi.fn(async () => ({ PATH: '/usr/bin' })),
  RUNTIME_DIR: '/tmp/forge-runtime'
}))
vi.mock('./instructions', () => ({ FORGE_PLUGIN_DIR: '/dev/null' }))
vi.mock('../../lib/e2e', () => ({ e2eHome: () => null }))

const { detectAgents } = await import('./registry')

const CLAUDE: AgentStatus = {
  id: 'claude',
  installed: true,
  path: '/bin/claude',
  version: null,
  loggedIn: true,
  account: 'a@example.com',
  plan: null
}

beforeEach(() => {
  detectClaude.mockReset()
  detectCodex.mockReset()
  detectAntigravity.mockReset()
  managedDeepSeek.mockReset()
  noteClaudeAccount.mockReset()
  detectClaude.mockResolvedValue(CLAUDE)
  detectCodex.mockResolvedValue({ id: 'codex', installed: false })
  detectAntigravity.mockResolvedValue({ id: 'antigravity', installed: false })
  managedDeepSeek.mockResolvedValue(null)
})

describe('detecting every AI', () => {
  it('notes the Claude account so a switch made outside Forge is noticed', async () => {
    const agents = await detectAgents()
    expect(agents).toContainEqual({
      ...CLAUDE,
      readyText: 'Ready · signed in with Claude (a@example.com)'
    })
    expect(noteClaudeAccount).toHaveBeenCalledWith(CLAUDE)
  })
})
