import { describe, expect, it } from 'vitest'
import { editorTheme, toHex6 } from './editor-theme'

const colors = {
  ink: '#030202',
  ink3: '#171717',
  line: '#222222',
  paper: '#ffffff',
  muted: '#a0a0a0',
  faint: '#858585',
  dim: '#5a5a5a',
  brand: '#0078d4'
}

describe('editorTheme', () => {
  it('puts the design tokens on the editor, with VS Code’s syntax colours', () => {
    const t = editorTheme(colors, true)
    expect(t.base).toBe('vs-dark')
    expect(t.colors['editor.background']).toBe('#030202')
    expect(t.colors['editorLineNumber.foreground']).toBe('#5a5a5a')
    expect(t.rules.find((r) => r.token === 'string')?.foreground).toBe('ce9178')
    expect(t.rules.find((r) => r.token === 'keyword')?.foreground).toBe('569cd6')
    expect(t.colors['editorBracketHighlight.foreground2']).toBe('#da70d6')
  })
  it('follows the light theme', () => {
    const t = editorTheme(colors, false)
    expect(t.base).toBe('vs')
    expect(t.rules.find((r) => r.token === 'keyword')?.foreground).toBe('0000ff')
  })
})

describe('toHex6', () => {
  it('gives Monaco six-digit hex', () => {
    expect(toHex6('#fff')).toBe('#ffffff')
    expect(toHex6(' #0078D4 ')).toBe('#0078d4')
    expect(toHex6('#11223344')).toBe('#112233')
    expect(toHex6('color-mix(in srgb, red, blue)')).toBe('#000000')
  })
})
