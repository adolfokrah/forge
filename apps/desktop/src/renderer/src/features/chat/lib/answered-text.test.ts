import { describe, expect, it } from 'vitest'
import type { AgentPrompt, AgentQuestion } from '@shared/models'
import { answeredText } from './answered-text'

const q = (id: string): AgentQuestion => ({
  id,
  header: id.toUpperCase(),
  question: `Which ${id}?`,
  options: [],
  multi: false
})

const permission: AgentPrompt = { kind: 'permission', id: 'p', title: 'Run npm', detail: null }

describe('answeredText', () => {
  it('covers a stopped reply and permissions', () => {
    expect(answeredText(permission, null)).toBe('Not answered (the reply stopped).')
    expect(answeredText(permission, { kind: 'permission', decision: 'deny' })).toBe('You said no.')
    expect(answeredText(permission, { kind: 'permission', decision: 'always' })).toBe(
      'You allowed it from now on.'
    )
    expect(answeredText(permission, { kind: 'permission', decision: 'allow' })).toBe(
      'You allowed it.'
    )
  })

  it('covers plans', () => {
    const plan: AgentPrompt = { kind: 'plan', id: 'p', plan: '' }
    expect(answeredText(plan, { kind: 'plan', approve: true })).toBe('You approved the plan.')
    expect(answeredText(plan, { kind: 'plan', approve: false, feedback: 'shorter' })).toBe(
      'You asked for changes: shorter'
    )
    expect(answeredText(plan, { kind: 'plan', approve: false })).toBe(
      'You did not approve the plan.'
    )
  })

  it('lists each question with its answer', () => {
    const question: AgentPrompt = { kind: 'question', id: 'p', questions: [q('color'), q('size')] }
    expect(answeredText(question, { kind: 'question', answers: { color: ['A', 'B'] } })).toBe(
      'COLOR: A, B · SIZE: no answer'
    )
  })
})
