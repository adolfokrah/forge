import { describe, expect, it } from 'vitest'
import { currentSection, navGroups, searchGroups } from './settings-nav'

describe('Settings nav', () => {
  it('lists Forge, then the open project by name, then Billing', () => {
    expect(navGroups(null, false).map((g) => g.label)).toEqual(['Forge', 'Billing'])
    expect(navGroups({ name: 'Sample Shop' }, false).map((g) => g.label)).toEqual([
      'Forge',
      'Sample Shop',
      'Billing'
    ])
  })

  it('shows Admin to admins only', () => {
    const titles = (admin: boolean): string[] =>
      navGroups(null, admin)[0].sections.map((s) => s.title)
    expect(titles(false)).not.toContain('Admin')
    expect(titles(true)).toContain('Admin')
  })

  it('lands on the project from a project, else on AI helpers', () => {
    expect(currentSection(navGroups(null, false), null)).toBe('ai')
    expect(currentSection(navGroups({ name: 'Shop' }, false), null)).toBe('secrets')
    expect(currentSection(navGroups({ name: 'Shop' }, false), 'appearance')).toBe('appearance')
    // A project page picked earlier, opened again from Home.
    expect(currentSection(navGroups(null, false), 'secrets')).toBe('ai')
  })

  it('groups the search’s matches and drops empty groups', () => {
    const found = searchGroups(navGroups({ name: 'Shop' }, false), 'theme')
    expect(found.map((g) => g.label)).toEqual(['Forge'])
    expect(found[0].sections.map((s) => s.title)).toEqual(['Appearance'])
  })
})
