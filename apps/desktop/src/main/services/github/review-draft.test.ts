import { describe, expect, it, vi } from 'vitest'

vi.mock('../agents/ask-once', () => ({ askOnce: vi.fn() }))
vi.mock('./git-remote', () => ({ gitRun: vi.fn() }))
vi.mock('./local-repo', () => ({ branch: vi.fn() }))

import { parseDraft } from './review-draft'

describe('parseDraft', () => {
  it('reads plain JSON', () => {
    expect(parseDraft('{"title":"New pricing","note":"Adds plans"}')).toEqual({
      title: 'New pricing',
      note: 'Adds plans'
    })
  })

  it('reads JSON wrapped in a fence or a sentence', () => {
    const reply = 'Here it is:\n```json\n{"title": " Fix footer ", "note": "- links"}\n```'
    expect(parseDraft(reply)).toEqual({ title: 'Fix footer', note: '- links' })
  })

  it('throws without a title', () => {
    expect(() => parseDraft('{"note":"x"}')).toThrow()
    expect(() => parseDraft('no json here')).toThrow()
  })
})
