import { describe, expect, it } from 'vitest'
import { projectTile } from './project-tile'

describe('projectTile', () => {
  it('uses the first letter or digit, upper case', () => {
    expect(projectTile('a', 'ama’s bakery').letter).toBe('A')
    expect(projectTile('a', '  3d shop').letter).toBe('3')
    expect(projectTile('a', '—').letter).toBe('?')
  })

  it('always gives the same project the same colour', () => {
    expect(projectTile('p-123', 'Shop').tone).toBe(projectTile('p-123', 'Renamed').tone)
  })
})
