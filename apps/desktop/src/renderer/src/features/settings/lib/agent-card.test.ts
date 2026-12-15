import { describe, expect, it } from 'vitest'
import type { AgentStatus } from '@shared/models'
import { agentCardLine } from './agent-card'

const ready = (plan: string | null): AgentStatus => ({
  id: 'claude',
  installed: true,
  path: '/bin/claude',
  version: '2',
  loggedIn: true,
  account: null,
  plan
})

describe('agentCardLine', () => {
  it('says how a ready AI is reached, and its plan', () => {
    expect(agentCardLine(ready('pro'), 'Ready · signed in with Claude')).toBe(
      'Signed in with Claude · Pro'
    )
    expect(agentCardLine(ready(null), 'Ready · uses your OpenAI API key')).toBe(
      'Uses your OpenAI API key'
    )
  })

  it('keeps the status of a missing or signed-out AI', () => {
    expect(agentCardLine({ id: 'codex', installed: false }, 'Builds with GPT.')).toBe(
      'Builds with GPT.'
    )
  })
})
