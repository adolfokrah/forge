import { describe, expect, it } from 'vitest'
import { versionNote, versionTitle } from './version-title'

describe('a saved version’s title and note', () => {
  it('takes the AI’s first sentence, plain and short', () => {
    expect(
      versionTitle(
        'Added a **download** dropdown to the hero buttons. It lists Mac, Windows and Linux.\n\n[preview:/]'
      )
    ).toBe('Added a download dropdown to the hero buttons')
    expect(versionTitle('- Made the navbar button match the hero')).toBe(
      'Made the navbar button match the hero'
    )
  })

  it('shortens a long sentence at a word', () => {
    const t = versionTitle(
      'Rebuilt the whole home page with a longer story, four feature columns, a pricing table and a new footer with every link'
    )
    expect(t.length).toBeLessThanOrEqual(72)
    expect(t.endsWith('…')).toBe(true)
    expect(t).not.toMatch(/\s…$/)
  })

  it('falls back to "Changes", never the person’s words', () => {
    expect(versionTitle('')).toBe('Changes')
    expect(versionTitle(null)).toBe('Changes')
    expect(versionTitle('[preview:/menu]')).toBe('Changes')
  })

  it('keeps the summary as the note, without preview cards', () => {
    expect(versionNote('Done.\n\n[preview:/]\n**Bold** line')).toBe('Done.\nBold line')
    expect(versionNote('')).toBeNull()
  })
})
