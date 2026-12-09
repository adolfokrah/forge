import { describe, expect, it } from 'vitest'
import { nameFromPrompt, slugify, uniqueSlug } from './naming'

describe('project naming', () => {
  it('uses the name after "called"', () => {
    expect(
      nameFromPrompt('A landing page for a coffee subscription called Brewline, with pricing')
    ).toBe('Brewline')
  })

  it('falls back to the first meaningful words', () => {
    expect(nameFromPrompt('an online store for my handmade candles')).toBe('Online Store Handmade')
  })

  it('makes safe, unique folder names', () => {
    expect(slugify('Café Brewline!')).toBe('cafe-brewline')
    expect(uniqueSlug('brewline', new Set(['brewline', 'brewline-2']))).toBe('brewline-3')
  })
})
