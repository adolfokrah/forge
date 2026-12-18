import { describe, expect, it, vi } from 'vitest'
import { harnessInfo } from '@forge/harness'
import type { AgentStatus } from '@shared/models'
import { HARNESS_INFOS } from '@shared/fixtures/harness-infos'

vi.mock('./instructions', () => ({ FORGE_PLUGIN_DIR: '/dev/null' }))
const { HARNESSES, harnessFor, harnessForModel } = await import('./harnesses')

const ready = (
  id: AgentStatus['id'],
  over: Partial<Extract<AgentStatus, { installed: true }>> = {}
): Extract<AgentStatus, { installed: true }> => ({
  id,
  installed: true,
  path: '/bin/agent',
  version: '1.0',
  loggedIn: true,
  account: null,
  plan: null,
  ...over
})

describe('the harnesses', () => {
  it('describe themselves the way the screens’ test fixture does', () => {
    // The fixture keeps a short sample of OpenCode's providers (checked below).
    const strip = (i: ReturnType<typeof harnessInfo>): unknown => ({
      ...i,
      meta: { ...i.meta, tile: undefined },
      providers: i.providers ? 'some' : null
    })
    expect(HARNESSES.map(harnessInfo).map(strip)).toEqual(HARNESS_INFOS.map(strip))
  })

  it('offer OpenCode’s providers subscriptions first, then API keys', () => {
    const providers = harnessInfo(harnessFor('opencode')).providers ?? []
    const kinds = providers.map((p) => p.kind)
    expect(kinds.indexOf('key')).toBeGreaterThan(kinds.lastIndexOf('plan'))
    expect(providers.find((p) => p.id === 'chatgpt')).toMatchObject({ kind: 'plan' })
    expect(providers.find((p) => p.id === 'kimi')).toMatchObject({ kind: 'plan' })
  })

  it('each ship a tile', () => {
    for (const h of HARNESSES) expect(h.meta.tile).toMatch(/^<svg/)
  })

  it('say Forge downloads each AI instead of asking people to install it themselves', () => {
    for (const h of HARNESSES) expect(h.meta.about).toContain('Forge downloads')
    expect(harnessFor('antigravity').meta.about).toContain('Antigravity CLI')
    expect(harnessFor('antigravity').meta.about).not.toContain('antigravity.google')
  })

  it('word the ready line for how each AI bills', () => {
    const claude = harnessFor('claude')
    expect(claude.readyText?.(ready('claude', { billing: 'cloud' }))).toContain('cloud provider')
    expect(claude.readyText?.(ready('claude', { billing: 'api-key', apiKey: true }))).toBe(
      'Ready · uses the Anthropic API key you added'
    )
    expect(claude.readyText?.(ready('claude', { account: 'a@b.c' }))).toBe(
      'Ready · signed in with Claude (a@b.c)'
    )
    expect(harnessFor('codex').readyText?.(ready('codex'))).toBe('Ready · signed in with ChatGPT')
    expect(harnessFor('deepseek').readyText?.(ready('deepseek'))).toBe(
      'Ready · uses your DeepSeek account'
    )
    expect(harnessFor('antigravity').readyText?.(ready('antigravity'))).toBe(
      'Ready · signed in with Google'
    )
  })

  it('route a model id to the harness that runs it, Claude taking any other name', () => {
    expect(harnessForModel('deepseek-flash').id).toBe('deepseek')
    expect(harnessForModel('some-old-claude-name').id).toBe('claude')
  })
})
