import { describe, expect, it } from 'vitest'
import type { AgentStep } from '@shared/models'
import { fileEdits, isFileEdit, stepIcon, failureIsLoud } from './steps'

const step = (over: Partial<AgentStep>): AgentStep => ({
  id: Math.random().toString(36),
  label: 'Updated the styles',
  detail: null,
  state: 'done',
  ...over
})

describe('file edits', () => {
  it('only counts steps with line counts', () => {
    expect(isFileEdit(step({ added: 2, removed: 0 }))).toBe(true)
    expect(isFileEdit(step({ label: 'Ran a command' }))).toBe(false)
  })

  it('adds up several edits of one file into one row', () => {
    const r = fileEdits([
      step({ detail: 'src/a.tsx', added: 3, removed: 1, preview: 'one' }),
      step({ label: 'Ran a command', detail: 'npm i' }),
      step({ detail: 'src/b.css', added: 2, removed: 7 }),
      step({ detail: 'src/a.tsx', added: 4, removed: 0, preview: 'two' })
    ])
    expect(r.files).toEqual([
      { path: 'src/a.tsx', added: 7, removed: 1, preview: 'two' },
      { path: 'src/b.css', added: 2, removed: 7, preview: null }
    ])
    expect([r.added, r.removed]).toEqual([9, 8])
  })
})

describe('stepIcon', () => {
  it('picks an icon from what the step did', () => {
    expect(stepIcon('Read a web page')).toBe('globe')
    expect(stepIcon('Searched the web')).toBe('globe')
    expect(stepIcon('Opened openai.com/codex in the browser')).toBe('globe')
    expect(stepIcon('Looked at the preview')).toBe('device-desktop')
    expect(stepIcon('Clicked “Buy” in the preview')).toBe('device-desktop')
    expect(stepIcon('Ran a command')).toBe('terminal')
    expect(stepIcon('Added a package')).toBe('terminal')
    expect(stepIcon('Searched the project')).toBe('search')
    expect(stepIcon('Planned the steps')).toBe('checklist')
    expect(stepIcon('Followed the design guide')).toBe('book')
    expect(stepIcon('Looked at what you attached')).toBe('file-media')
    expect(stepIcon('Downloaded a photo from Unsplash')).toBe('cloud-download')
    expect(stepIcon('Made 4 images with Higgsfield · 18s')).toBe('sparkle')
    expect(stepIcon('Opened /menu')).toBe('device-desktop')
    expect(stepIcon('Looked at the styles')).toBe('eye')
    expect(stepIcon('Something new')).toBe('sparkle')
  })
})

describe('failed actions', () => {
  const step = (id: string, state: AgentStep['state']): AgentStep => ({
    id,
    label: 'Ran a command',
    detail: null,
    state
  })
  const steps = [step('a', 'failed'), step('b', 'done'), step('c', 'failed')]

  it('stay quiet when the AI moved past them', () => {
    expect(failureIsLoud(steps, 0, true, true)).toBe(false)
    expect(failureIsLoud(steps, 2, true, false)).toBe(false)
    expect(failureIsLoud(steps, 2, false, true)).toBe(false)
  })

  it('show red when the reply failed on its last action', () => {
    expect(failureIsLoud(steps, 2, true, true)).toBe(true)
    expect(failureIsLoud(steps, 1, true, true)).toBe(false)
  })
})
