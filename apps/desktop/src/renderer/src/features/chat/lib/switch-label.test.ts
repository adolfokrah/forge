import { describe, expect, it } from 'vitest'
import type { ModelOption } from '@shared/models'
import { HARNESS_INFOS } from '@shared/fixtures/harness-infos'
import { modelSwitches, type Message } from '@renderer/lib/chat-messages'
import { switchLabel } from './switch-label'

const reply = (model?: string): Message => ({
  role: 'assistant',
  parts: [],
  status: 'done',
  error: null,
  model
})
const ask: Message = { role: 'user', text: 'hi', attachments: [] }

describe('the "Switched to" line', () => {
  it('marks a reply written by another model than the reply before it', () => {
    const messages = [
      ask,
      reply('opus'),
      ask,
      reply('opus'),
      ask,
      reply('opencode/big-pickle'),
      ask,
      reply('opus')
    ]
    expect([...modelSwitches(messages)]).toEqual([
      [5, 'opencode/big-pickle'],
      [7, 'opus']
    ])
  })

  it('never marks the first reply, or replies saved before models were recorded', () => {
    expect(modelSwitches([ask, reply(), ask, reply('opus'), ask, reply('opus')]).size).toBe(0)
  })

  it('names the model and the AI that runs it', () => {
    const options: ModelOption[] = [
      {
        id: 'opencode/big-pickle',
        label: 'Big Pickle',
        family: 'opencode',
        agent: 'opencode',
        available: true,
        note: null
      }
    ]
    expect(switchLabel('opencode/big-pickle', options, HARNESS_INFOS)).toBe(
      'Switched to Big Pickle · OpenCode'
    )
    expect(switchLabel('opencode/gone-model', options, HARNESS_INFOS)).toBe(
      'Switched to gone-model'
    )
  })
})
