import { describe, expect, it } from 'vitest'
import { grownKind } from './project-kind'

describe('grownKind', () => {
  it('stays a design project until a site or app is set up', () => {
    expect(grownKind(null)).toBe('design')
    expect(grownKind('not json')).toBe('design')
  })

  it('becomes a mobile app with Expo, a website otherwise', () => {
    expect(grownKind(JSON.stringify({ dependencies: { expo: '~58.1.3' } }))).toBe('mobile')
    expect(grownKind(JSON.stringify({ dependencies: { '@tanstack/react-start': '1' } }))).toBe(
      'web'
    )
  })
})
