import { describe, expect, it } from 'vitest'
import { keepSection, styleSection } from './brief-text'

const changed = { name: '--brand', before: '#111', after: '#222' }
const added = { name: '--r-btn', before: '', after: '8px' }

describe('keepSection', () => {
  it('is empty when nothing changed', () => {
    expect(keepSection([])).toEqual([])
  })

  it('tells the AI to use the site’s value for each change', () => {
    const lines = keepSection([changed])
    expect(lines[0]).toBe('')
    expect(lines[1]).toBe('## Site style: keep the site’s current look')
    expect(lines.at(-1)).toBe('- `--brand`: use the site’s `#111`, not the board’s `#222`')
  })

  it('says to leave out a token the site doesn’t have', () => {
    expect(keepSection([added]).at(-1)).toBe(
      '- `--r-btn`: use the site’s `(no such token: leave it out)`, not the board’s `8px`'
    )
  })

  it('has one line per change', () => {
    expect(keepSection([changed, added])).toHaveLength(keepSection([changed]).length + 1)
  })
})

describe('styleSection', () => {
  it('is empty when nothing changed', () => {
    expect(styleSection([])).toEqual([])
  })

  it('lists each change, before → after, or as new', () => {
    const lines = styleSection([changed, added])
    expect(lines[1]).toBe('## Site style changes to apply across the whole site')
    expect(lines).toContain('- `--brand`: `#111` → `#222`')
    expect(lines).toContain('- `--r-btn`: new: `8px`')
  })

  it('ends with how to find the project’s own design tokens', () => {
    expect(styleSection([changed]).at(-1)).toMatch(/^Find where this project keeps its look/)
  })
})
