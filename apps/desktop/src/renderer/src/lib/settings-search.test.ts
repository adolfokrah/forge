import { describe, expect, it } from 'vitest'
import { matchSections } from './settings-search'

const sections = [
  { title: 'Appearance', terms: 'theme dark light code text size' },
  { title: 'Projects', terms: 'folder saved versions automatically preview start' }
]

describe('Search settings', () => {
  it('shows every section for an empty search', () => {
    expect(matchSections(sections, '  ')).toHaveLength(2)
  })
  it('matches titles and setting words, any case', () => {
    expect(matchSections(sections, 'THEME').map((s) => s.title)).toEqual(['Appearance'])
    expect(matchSections(sections, 'preview start').map((s) => s.title)).toEqual(['Projects'])
  })
  it('needs every word to match', () => {
    expect(matchSections(sections, 'theme folder')).toEqual([])
  })
})
