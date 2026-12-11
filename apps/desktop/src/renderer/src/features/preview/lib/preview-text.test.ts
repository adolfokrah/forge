import { describe, expect, it } from 'vitest'
import { addressText, approvalLines, pickCountText, pickedNote } from './preview-text'

describe('pickedNote', () => {
  it('reads naturally for one part or several', () => {
    expect(pickedNote(1)).toBe('Added to your message. Now say what to change.')
    expect(pickedNote(3)).toBe('Added 3 parts to your message. Now say what to change.')
  })
})

describe('addressText', () => {
  it('shows the mode hint first, then a note, then the default', () => {
    expect(addressText(true, false, 'n')).toMatch(/^Click the parts/)
    expect(addressText(false, true, 'n')).toMatch(/^Draw on the page/)
    expect(addressText(false, false, 'n')).toBe('n')
    expect(addressText(false, false, null)).toBe('Preview · only you can see this')
  })
})

describe('pickCountText', () => {
  it('counts what is selected', () => {
    expect(pickCountText(0)).toBe('Click the parts you want to change')
    expect(pickCountText(2)).toBe('2 selected · click one again to unselect it')
  })
})

describe('approvalLines', () => {
  it('lists install, start and scripts', () => {
    expect(
      approvalLines({
        fingerprint: 'f',
        install: 'npm i',
        start: null,
        scripts: { dev: 'vite' },
        files: []
      })
    ).toEqual(['Install: npm i', 'Script "dev": vite'])
  })
})
