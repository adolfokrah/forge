import { describe, expect, it } from 'vitest'
import { joinClaims } from './claims'

describe('media shared by replies running side by side', () => {
  it('shows a file in the first reply that finds it, and an edit of it again', () => {
    const a = joinClaims('/p')
    const b = joinClaims('/p')
    expect(a.claim('hero.png', 1)).toBe(true)
    expect(b.claim('hero.png', 1)).toBe(false)
    expect(b.claim('hero.png', 2)).toBe(true)
    a.leave()
    b.leave()
    // Once no reply watches, the next one starts with a clean slate.
    expect(joinClaims('/p').claim('hero.png', 2)).toBe(true)
  })
})
