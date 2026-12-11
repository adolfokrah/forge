import { describe, expect, it } from 'vitest'
import { versionStep } from './version-step'

const versions = [{ at: 30 }, { at: 20 }, { at: 10 }]

describe('versionStep', () => {
  it('shows the newest as the last of them', () => {
    expect(versionStep(versions, 30)).toEqual({ n: 3, total: 3, older: 20, newer: null })
  })

  it('steps both ways from a version in the middle', () => {
    expect(versionStep(versions, 20)).toEqual({ n: 2, total: 3, older: 10, newer: 30 })
  })

  it('stops at the oldest', () => {
    expect(versionStep(versions, 10)).toEqual({ n: 1, total: 3, older: null, newer: 20 })
  })

  it('treats a frame showing none of them as the newest', () => {
    expect(versionStep(versions, null)?.n).toBe(3)
  })

  it('has nothing to step through with one version', () => {
    expect(versionStep([{ at: 1 }], 1)).toBeNull()
  })
})
