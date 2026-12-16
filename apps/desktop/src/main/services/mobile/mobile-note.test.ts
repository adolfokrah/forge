import { describe, expect, it } from 'vitest'
import { MOBILE_NOTE, mobileTurnNote } from './mobile-note'

describe('mobileTurnNote', () => {
  it('passes on what the phone logged, not the server’s lines', () => {
    const note = mobileTurnNote(['Starting Metro Bundler', 'iOS  ERROR  Boom', '    at App'])
    expect(note.startsWith(MOBILE_NOTE)).toBe(true)
    expect(note).toContain('iOS  ERROR  Boom\n    at App')
    expect(note).not.toContain('Metro')
  })

  it('says so when the phone logged nothing', () => {
    expect(mobileTurnNote(['Starting Metro Bundler'])).toContain('hasn’t logged anything')
  })
})
