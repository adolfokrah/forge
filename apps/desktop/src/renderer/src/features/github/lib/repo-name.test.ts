import { describe, expect, it } from 'vitest'
import { repoName } from './repo-name'

describe('repoName', () => {
  it('makes a lowercase name with dashes', () => {
    expect(repoName('My Bakery Site!')).toBe('my-bakery-site')
    expect(repoName('keep.dots_and-dashes')).toBe('keep.dots_and-dashes')
  })
  it('trims dashes at the ends and falls back to my-site', () => {
    expect(repoName('  hello  ')).toBe('hello')
    expect(repoName('***')).toBe('my-site')
    expect(repoName('')).toBe('my-site')
  })
  it('stops at 100 characters', () => {
    expect(repoName('a'.repeat(120))).toHaveLength(100)
  })
})
