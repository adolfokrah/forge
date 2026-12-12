import { describe, expect, it } from 'vitest'
import { applyEvent, type AssistantMessage } from './chat-messages'

const empty: AssistantMessage = { role: 'assistant', parts: [], status: 'working', error: null }

describe('chat stream in the UI', () => {
  it('keeps one live to-do list per reply', () => {
    let m = applyEvent(empty, { type: 'todos', items: [{ text: 'A', status: 'pending' }] })
    m = applyEvent(m, { type: 'text', delta: 'Working on it' })
    m = applyEvent(m, { type: 'todos', items: [{ text: 'A', status: 'completed' }] })
    expect(m.parts.filter((p) => p.kind === 'todos')).toEqual([
      { kind: 'todos', items: [{ text: 'A', status: 'completed' }] }
    ])
  })

  it('groups images and videos that come together, and starts a new group after text', () => {
    const a = { path: '.forge/generated/fox.png', kind: 'image' as const }
    const b = { path: 'public/media/demo.mp4', kind: 'video' as const }
    let m = applyEvent(empty, { type: 'media', media: a })
    m = applyEvent(m, { type: 'media', media: b })
    m = applyEvent(m, { type: 'text', delta: 'Here they are' })
    m = applyEvent(m, { type: 'media', media: a })
    expect(m.parts).toEqual([
      { kind: 'media', items: [a, b] },
      { kind: 'text', text: 'Here they are' },
      { kind: 'media', items: [a] }
    ])
  })

  it('marks a prompt answered, and unanswered prompts closed when the reply ends', () => {
    const ask = { kind: 'permission' as const, id: 'p1', title: 'Ran a command', detail: 'ls' }
    const plan = { kind: 'plan' as const, id: 'p2', plan: '1. Hero' }
    let m = applyEvent(empty, { type: 'prompt', prompt: ask })
    m = applyEvent(m, {
      type: 'prompt-resolved',
      id: 'p1',
      answer: { kind: 'permission', decision: 'allow' }
    })
    m = applyEvent(m, { type: 'prompt', prompt: plan })
    m = applyEvent(m, { type: 'done', ok: false, message: 'Stopped.' })
    expect(m.parts).toEqual([
      { kind: 'prompt', prompt: ask, answer: { kind: 'permission', decision: 'allow' } },
      { kind: 'prompt', prompt: plan, answer: null }
    ])
  })

  it('attaches command output to its step', () => {
    let m = applyEvent(empty, {
      type: 'step-start',
      step: { id: 's1', label: 'Ran a command', detail: 'ls', state: 'running' }
    })
    m = applyEvent(m, { type: 'step-output', id: 's1', text: 'a.txt' })
    expect(m.parts[0]).toMatchObject({ kind: 'steps', steps: [{ id: 's1', output: 'a.txt' }] })
  })
})
