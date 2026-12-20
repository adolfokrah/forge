import { describe, expect, it } from 'vitest'
import {
  noteLabel,
  PICK_BAR_H,
  pickBarAction,
  pickBarBounds,
  pickBarHtml,
  pickBarNote
} from './pick-bar-page'

describe('Select’s floating bar over the live preview', () => {
  it('sits at the bottom centre of the preview', () => {
    expect(pickBarBounds({ x: 100, y: 50, width: 1000, height: 700 })).toEqual({
      x: 340,
      y: 50 + 700 - PICK_BAR_H - 8,
      width: 520,
      height: PICK_BAR_H
    })
    // A narrow (phone) preview: the bar fits inside it.
    expect(pickBarBounds({ x: 0, y: 0, width: 390, height: 600 }).width).toBe(374)
  })

  it('reads which button was pressed from its page’s message', () => {
    expect(pickBarAction('forge-pick-bar:finish')).toBe('finish')
    expect(pickBarAction('forge-pick-bar:clear')).toBe('clear')
    expect(pickBarAction('forge-pick-bar:draw')).toBe('draw')
    expect(pickBarAction('forge-pick-bar:nope')).toBeNull()
    expect(pickBarAction('something else')).toBeNull()
  })

  it('draws in the theme’s colours', () => {
    expect(pickBarHtml(true)).toContain('#111114')
    expect(pickBarHtml(false)).toContain('#f2f2f2')
  })

  it('reads a note answer from its page’s message', () => {
    expect(pickBarNote('forge-pick-bar:note-save:Make it bigger')).toEqual({
      action: 'save',
      text: 'Make it bigger'
    })
    expect(pickBarNote('forge-pick-bar:note-save:a: b')).toMatchObject({ text: 'a: b' })
    expect(pickBarNote('forge-pick-bar:note-cancel')).toEqual({ action: 'cancel', text: '' })
    expect(pickBarNote('forge-pick-bar:note-remove')).toEqual({ action: 'remove', text: '' })
    expect(pickBarNote('forge-pick-bar:note-hack:x')).toBeNull()
    // A button press is not a note.
    expect(pickBarNote('forge-pick-bar:finish')).toBeNull()
  })

  it('shows the element’s name only when it looks like one', () => {
    expect(noteLabel('button.cta')).toBe('button.cta')
    expect(noteLabel('div')).toBe('div')
    expect(noteLabel('Enter your password to continue')).toBe('element')
    expect(noteLabel(42)).toBe('element')
  })
})
