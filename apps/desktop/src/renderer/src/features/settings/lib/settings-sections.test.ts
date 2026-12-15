import { describe, expect, it } from 'vitest'
import { sectionByTitle } from './settings-sections'

describe('sectionByTitle', () => {
  it('finds a page’s section by its title, Forge’s, the project’s or Billing’s', () => {
    expect(sectionByTitle('Appearance')?.id).toBe('appearance')
    expect(sectionByTitle('Skills')?.id).toBe('skills')
    expect(sectionByTitle('Invoices')?.title).toBe('Invoices')
    expect(sectionByTitle('Nope')).toBeNull()
  })
})
