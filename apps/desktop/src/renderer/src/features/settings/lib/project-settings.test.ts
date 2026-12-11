import { describe, expect, it } from 'vitest'
import { slugify } from './project-settings'

describe('slugify', () => {
  it('makes a short dashed name', () => {
    expect(slugify('  Brand Voice!! ')).toBe('brand-voice')
    expect(slugify('x'.repeat(50))).toHaveLength(40)
    expect(slugify('***')).toBe('')
  })
})
