import { describe, expect, it, vi } from 'vitest'
import type { Command } from '../types'
import { groupCommands, highlight } from './palette-search'

const cmd = (id: string, label: string, keys?: string[]): Command => ({
  id,
  icon: 'x',
  label,
  keys,
  run: vi.fn()
})

describe('highlight', () => {
  it('leaves the label alone without a query', () => {
    expect(highlight('View: Code', '')).toEqual({ kind: 'plain' })
  })
  it('marks one run for a substring', () => {
    expect(highlight('View: Code', 'code')).toEqual({ kind: 'run', at: 6, length: 4 })
  })
  it('marks letters in order for a fuzzy match', () => {
    expect(highlight('View: Code', 'vc')).toEqual({ kind: 'letters', indices: [0, 6] })
  })
  it('is null when the letters are not all there', () => {
    expect(highlight('View: Code', 'zz')).toBeNull()
  })
})

describe('groupCommands', () => {
  const commands = [cmd('a', 'View: Code'), cmd('b', 'View: History'), cmd('c', 'Go: Home')]
  it('puts recent commands first when there is no query', () => {
    const g = groupCommands(commands, '', ['c', 'gone'])
    expect(g.recentOnes.map((x) => x.c.id)).toEqual(['c'])
    expect(g.rest.map((x) => x.c.id)).toEqual(['a', 'b'])
    expect(g.flat.map((x) => x.c.id)).toEqual(['c', 'a', 'b'])
  })
  it('filters and ranks while searching', () => {
    const g = groupCommands(commands, 'hist', ['b'])
    expect(g.recentOnes).toEqual([])
    expect(g.flat.map((x) => x.c.id)).toEqual(['b'])
  })
})

describe('groupCommands ranking', () => {
  it('puts substrings first, then all words, then letter-by-letter', () => {
    const commands = [
      cmd('fuzzy', 'Network Projector'),
      cmd('words', 'Project: New'),
      cmd('exact', 'New Project')
    ]
    expect(groupCommands(commands, 'new proj', []).flat.map((x) => x.c.id)).toEqual([
      'exact',
      'words',
      'fuzzy'
    ])
  })
})
