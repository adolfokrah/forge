import { describe, expect, it } from 'vitest'
import { treeIndent } from './files'

describe('treeIndent', () => {
  it('steps 12px a level from 8px, like the design', () => {
    expect([0, 1, 2].map(treeIndent)).toEqual([8, 20, 32])
  })
})
