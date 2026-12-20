import { describe, expect, it } from 'vitest'
import type { AgentStep } from '@shared/models'
import type { AssistantMessage, Part } from '@renderer/lib/chat-messages'
import { foldLabel, turnFold } from './turn-fold'

const step = (id: string, extra: Partial<AgentStep> = {}): AgentStep => ({
  id,
  label: `Ran ${id}`,
  detail: null,
  state: 'done',
  ...extra
})
const reply = (parts: Part[], extra: Partial<AssistantMessage> = {}): AssistantMessage => ({
  role: 'assistant',
  parts,
  status: 'done',
  error: null,
  startedAt: 1_000,
  finishedAt: 66_000,
  ...extra
})

describe('turnFold', () => {
  it('folds the work and keeps the final answer', () => {
    const fold = turnFold(
      reply([
        { kind: 'text', text: 'Looking around.' },
        { kind: 'thinking', text: 'hmm' },
        { kind: 'steps', steps: [step('a')] },
        { kind: 'text', text: 'Done.' }
      ])
    )
    expect(fold).toEqual({ label: 'Worked for 1m 05s', show: ['none', 'none', 'none', 'all'] })
  })

  it('keeps changed files, media and cards in view', () => {
    const fold = turnFold(
      reply([
        { kind: 'text', text: 'Here:\n[preview:/]' },
        { kind: 'steps', steps: [step('a'), step('b', { added: 2, removed: 0 })] },
        { kind: 'media', items: [] },
        { kind: 'text', text: 'Done.' }
      ])
    )
    expect(fold?.show).toEqual(['all', 'edits', 'all', 'all'])
  })

  it('does not fold while working, or when nothing would hide', () => {
    expect(
      turnFold(reply([{ kind: 'steps', steps: [step('a')] }], { status: 'working' }))
    ).toBeNull()
    expect(turnFold(reply([{ kind: 'text', text: 'Hi' }]))).toBeNull()
    expect(
      turnFold(
        reply([
          { kind: 'steps', steps: [step('b', { added: 1 })] },
          { kind: 'text', text: 'Ok' }
        ])
      )
    ).toBeNull()
  })
})

describe('turnFold edge cases', () => {
  it('keeps the answer when a step lands after it', () => {
    const fold = turnFold(
      reply([
        { kind: 'steps', steps: [step('a')] },
        { kind: 'text', text: 'Done.' },
        { kind: 'steps', steps: [step('media-check', { state: 'failed' })] }
      ])
    )
    expect(fold?.show).toEqual(['none', 'all', 'none'])
  })

  it('reads padded card lines as the chat does', () => {
    const fold = turnFold(
      reply([
        { kind: 'text', text: 'See:\n  [preview:/menu]  ' },
        { kind: 'steps', steps: [step('a')] },
        { kind: 'text', text: 'Done.' }
      ])
    )
    expect(fold?.show[0]).toBe('all')
  })
})

describe('foldLabel', () => {
  it('says how the reply ended', () => {
    expect(foldLabel(reply([], { finishedAt: 13_000 }))).toBe('Worked for 12s')
    expect(foldLabel(reply([], { status: 'failed', error: 'Stopped.' }))).toBe(
      'Stopped after 1m 05s'
    )
    expect(foldLabel(reply([], { status: 'failed', error: 'Boom' }))).toBe('Failed after 1m 05s')
    expect(foldLabel(reply([], { finishedAt: undefined }))).toBe('Worked')
  })
})
