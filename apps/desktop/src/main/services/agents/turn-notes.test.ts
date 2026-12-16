import { describe, expect, it } from 'vitest'
import { cardsNote } from './turn-notes'

const WEB = { website: true, phone: false }
const PHONE = { website: false, phone: true }

describe('the cards note', () => {
  it('asks for no card for the tab on screen', () => {
    expect(cardsNote('site', WEB)).toContain('The site is on screen now, so no [preview:] lines.')
    expect(cardsNote('artifacts', WEB)).toContain('no [design:] lines')
    expect(cardsNote('motion', WEB)).toContain('no [video:] lines')
    expect(cardsNote(null, WEB)).toContain('None of them is on screen now.')
  })

  it('gives a mobile app an [app] card instead of page cards', () => {
    const note = cardsNote(null, PHONE)
    expect(note).toContain('`[app]`')
    expect(note).not.toContain('[preview:')
    expect(cardsNote('site', PHONE)).toContain('so no [app] line')
  })

  it('offers both cards when the project runs a website and a mobile app', () => {
    const note = cardsNote(null, { website: true, phone: true })
    expect(note).toContain('`[preview:/path]`')
    expect(note).toContain('`[app]`')
  })
})
