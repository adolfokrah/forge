import { describe, expect, it } from 'vitest'
import type { AgentStatus, AgentUsage, ModelOption } from '@shared/models'
import { HARNESS_INFOS } from '@shared/fixtures/harness-infos'
import { filterModels, isRecommended, planRows, planUsage, shortModelLabel } from './model-picker'

const model = (over: Partial<ModelOption>): ModelOption => ({
  id: 'opus',
  label: 'Claude Opus',
  family: 'claude',
  agent: 'claude',
  available: true,
  note: null,
  ...over
})

describe('model picker', () => {
  it('lists every plan with what it needs', () => {
    const agents: AgentStatus[] = [
      {
        id: 'claude',
        installed: true,
        path: '/c',
        version: null,
        loggedIn: true,
        account: 'a@b.c',
        plan: 'pro'
      },
      {
        id: 'codex',
        installed: true,
        path: '/x',
        version: null,
        loggedIn: false,
        account: null,
        plan: null
      }
    ]
    const rows = planRows(
      [model({}), model({ family: 'gpt', agent: 'codex', available: false })],
      agents,
      HARNESS_INFOS
    )
    // OpenCode's free models come first.
    expect(rows.map((r) => [r.name, r.status, r.ready])).toEqual([
      ['OpenCode', 'Set it up to use it', false],
      ['Claude', 'Claude pro · signed in', true],
      ['ChatGPT', 'Sign in to use it', false],
      ['DeepSeek', 'Set it up to use it', false],
      ['Gemini', 'Set it up to use it', false],
      ['Grok', 'Set it up to use it', false],
      ['Muse', 'Set it up to use it', false]
    ])
  })

  it('calls a ready free AI by its tag', () => {
    const agents = [
      {
        id: 'opencode',
        installed: true,
        path: '/o',
        version: null,
        loggedIn: true,
        account: null,
        plan: null
      }
    ] as AgentStatus[]
    const rows = planRows([model({ agent: 'opencode' })], agents, HARNESS_INFOS)
    expect(rows[0]).toMatchObject({ name: 'OpenCode', status: 'Free models · ready', ready: true })
  })

  it('shortens model names', () => {
    expect(shortModelLabel('Claude · Default (Opus 5.5)')).toBe('Opus 5.5')
    expect(shortModelLabel('Claude Sonnet')).toBe('Sonnet')
    expect(shortModelLabel('GPT-5.5')).toBe('GPT-5.5')
    expect(isRecommended(model({ id: 'default' }))).toBe(true)
    expect(isRecommended(model({}))).toBe(false)
  })

  it('reads the weekly use, or the first limit', () => {
    const at = '2026-01-01T00:00:00Z'
    const u = (windows: { label: string; usedPercent: number }[]): AgentUsage => ({
      agent: 'claude' as const,
      windows: windows.map((w) => ({ ...w, resetsAt: null })),
      blocked: false,
      blockedUntil: null,
      checkedAt: at
    })
    expect(
      planUsage(
        u([
          { label: '5-hour limit', usedPercent: 70 },
          { label: 'Weekly limit', usedPercent: 38.2 }
        ])
      )
    ).toEqual({ percent: 38, text: '38% of this week' })
    expect(planUsage(u([{ label: '5-hour limit', usedPercent: 12 }]))).toEqual({
      percent: 12,
      text: '12% of the 5-hour limit'
    })
    expect(planUsage(undefined)).toBeNull()
  })

  it('searches models by every word typed, in their name or id', () => {
    const list = [
      model({ id: 'opencode/big-pickle', label: 'Big Pickle' }),
      model({ id: 'openrouter/moonshotai/kimi-k2', label: 'Openrouter · Moonshotai/kimi K2' }),
      model({ id: 'opencode/hy4-flash-free', label: 'Hy4 Flash', free: true })
    ]
    expect(filterModels(list, '')).toEqual(list)
    expect(filterModels(list, 'KIMI').map((m) => m.id)).toEqual(['openrouter/moonshotai/kimi-k2'])
    expect(filterModels(list, 'flash free').map((m) => m.label)).toEqual(['Hy4 Flash'])
    expect(filterModels(list, 'gpt')).toEqual([])
  })
})
