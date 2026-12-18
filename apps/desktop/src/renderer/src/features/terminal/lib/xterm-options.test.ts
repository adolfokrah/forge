import { describe, expect, it } from 'vitest'
import { xtermTheme } from './xterm-options'

const colors = {
  ink: '#070708',
  ink3: '#1f1f24',
  line: '#1f1f24',
  paper: '#ffffff',
  muted: '#bcbdc6',
  faint: '#888889',
  dim: '#5d5d63',
  brand: '#2f71e3'
}

describe('xtermTheme', () => {
  it('draws the terminal in the theme’s ink, text and brand', () => {
    expect(xtermTheme(colors)).toEqual({
      background: '#070708',
      foreground: '#ffffff',
      cursor: '#2f71e3',
      cursorAccent: '#070708',
      selectionBackground: '#2f71e359'
    })
  })
})
