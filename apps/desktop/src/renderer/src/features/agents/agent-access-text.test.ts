import { describe, expect, it } from 'vitest'
import type { AgentStatus } from '@shared/models'
import {
  AGENT_NAMES,
  agentStatusText,
  missingText,
  needsAccessText,
  readyText,
  signInLabel
} from './agent-access-text'

const IDS = ['claude', 'codex', 'deepseek', 'antigravity'] as const

const installed = (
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

describe('agent access text', () => {
  it('uses one sign-in label for every AI', () => {
    expect(IDS.map((id) => signInLabel(id))).toEqual([
      'Sign in with Claude',
      'Sign in with ChatGPT',
      'Sign in with DeepSeek',
      'Sign in with Google'
    ])
  })

  it('names every AI', () => {
    expect(IDS.map((id) => AGENT_NAMES[id])).toEqual([
      'Claude',
      'ChatGPT (Codex)',
      'DeepSeek',
      'Gemini (Antigravity)'
    ])
  })

  it('says missing, signed out, or ready in one place', () => {
    for (const id of IDS) {
      expect(agentStatusText({ id, installed: false })).toBe(missingText(id))
      expect(agentStatusText(installed(id, { loggedIn: false }))).toBe(needsAccessText(id))
      const ready = installed(id)
      expect(agentStatusText(ready)).toBe(readyText(ready))
    }
  })

  it('says Forge downloads Gemini instead of asking people to install it themselves', () => {
    for (const id of IDS) expect(missingText(id)).toContain('Forge downloads')
    expect(missingText('antigravity')).toContain('Antigravity CLI')
    expect(missingText('antigravity')).not.toContain('antigravity.google')
  })
})
