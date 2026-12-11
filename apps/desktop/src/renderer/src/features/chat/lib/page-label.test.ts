import { describe, expect, it } from 'vitest'
import { pageLabel, shotKey } from './page-label'

describe('pageLabel', () => {
  it('names the home page and keeps other paths', () => {
    expect(pageLabel('/')).toBe('Home page')
    expect(pageLabel('')).toBe('Home page')
    expect(pageLabel('/menu')).toBe('/menu')
  })

  it('adds a readable section name', () => {
    expect(pageLabel('/#our-prices')).toBe('Home page · our prices')
    expect(pageLabel('/menu#hot_drinks')).toBe('/menu · hot drinks')
  })
})

describe('shotKey', () => {
  it('gives the same name for the same parts and a different one otherwise', () => {
    expect(shotKey('p', '/menu', 'reply')).toBe(shotKey('p', '/menu', 'reply'))
    expect(shotKey('p', '/menu', 'reply')).not.toBe(shotKey('p', '/menu', 'other'))
    expect(shotKey('p', '/menu', 'reply')).toHaveLength(14)
  })
})
