import { describe, expect, it } from 'vitest'
import type { AgentStatus } from '@shared/models'
import { HARNESS_INFOS } from '@shared/fixtures/harness-infos'
import { agentStatusText } from './agent-access-text'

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
  it('says missing, signed out, or ready in one place, in each harness’s words', () => {
    for (const info of HARNESS_INFOS) {
      const id = info.id as AgentStatus['id']
      expect(agentStatusText({ id, installed: false }, info)).toBe(info.meta.about)
      expect(agentStatusText(installed(id, { loggedIn: false }), info)).toBe(
        info.meta.signedOutText
      )
      expect(agentStatusText(installed(id, { readyText: 'Ready · here' }), info)).toBe(
        'Ready · here'
      )
    }
  })

  it('still reads before the harnesses are known', () => {
    expect(agentStatusText({ id: 'claude', installed: false }, null)).toBe('')
    expect(agentStatusText(installed('claude'), null)).toBe('Ready')
  })
})
