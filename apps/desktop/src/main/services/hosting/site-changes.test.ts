import { describe, expect, it } from 'vitest'
import { touchesSite } from './site-changes'

describe('touchesSite', () => {
  it('ignores Forge’s own files', () => {
    expect(touchesSite(['.forge/artifacts/board.json', '.forge/chats/a.json', 'AGENTS.md'])).toBe(
      false
    )
    expect(touchesSite([])).toBe(false)
  })
  it('counts the site’s files', () => {
    expect(touchesSite(['.forge/board.json', 'src/routes/index.tsx'])).toBe(true)
    expect(touchesSite(['public/logo.png'])).toBe(true)
  })
})
