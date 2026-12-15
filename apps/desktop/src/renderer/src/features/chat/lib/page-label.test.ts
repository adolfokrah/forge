import { describe, expect, it } from 'vitest'
import { pageLabel, shotKey } from './page-label'

describe('pageLabel', () => {
  it('names the home page and other pages by their last part', () => {
    expect(pageLabel('/')).toBe('Home')
    expect(pageLabel('')).toBe('Home')
    expect(pageLabel('/menu')).toBe('Menu')
    expect(pageLabel('/docs/getting-started')).toBe('Getting started')
  })

  it('adds a readable section name', () => {
    expect(pageLabel('/#download')).toBe('Home · Download')
    expect(pageLabel('/menu#hot_drinks')).toBe('Menu · Hot drinks')
  })
})

describe('shotKey', () => {
  it('gives the same name for the same parts and a different one otherwise', () => {
    expect(shotKey('p', '/menu', 'reply')).toBe(shotKey('p', '/menu', 'reply'))
    expect(shotKey('p', '/menu', 'reply')).not.toBe(shotKey('p', '/menu', 'other'))
    expect(shotKey('p', '/menu', 'reply')).toHaveLength(14)
  })
})
