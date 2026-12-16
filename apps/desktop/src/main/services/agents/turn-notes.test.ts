import { describe, expect, it } from 'vitest'
import { cardsNote } from './turn-notes'

describe('the cards note', () => {
  it('asks for no card for the tab on screen', () => {
    expect(cardsNote('site', false)).toContain('The site is on screen now, so no [preview:] lines.')
    expect(cardsNote('artifacts', false)).toContain('no [design:] lines')
    expect(cardsNote('motion', false)).toContain('no [video:] lines')
    expect(cardsNote(null, false)).toContain('None of them is on screen now.')
  })

  it('gives a phone app an [app] card instead of page cards', () => {
    const note = cardsNote(null, true)
    expect(note).toContain('`[app]`')
    expect(note).not.toContain('[preview:')
    expect(cardsNote('site', true)).toContain('so no [app] line')
  })
})
