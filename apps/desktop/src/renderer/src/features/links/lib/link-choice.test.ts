import { describe, expect, it } from 'vitest'
import { linkHost, rememberedLinkChoice, rememberLinkChoice } from './link-choice'

const memory = (): Storage => {
  const m = new Map<string, string>()
  return {
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
    removeItem: (k: string) => void m.delete(k)
  } as Storage
}

describe('where links open', () => {
  it('asks each time until a choice is remembered, and can forget it', () => {
    const s = memory()
    expect(rememberedLinkChoice(s)).toBeNull()
    rememberLinkChoice('forge', s)
    expect(rememberedLinkChoice(s)).toBe('forge')
    rememberLinkChoice(null, s)
    expect(rememberedLinkChoice(s)).toBeNull()
  })

  it('ignores anything else stored there, and storage that fails', () => {
    const s = memory()
    s.setItem('forge.linkOpen', 'somewhere')
    expect(rememberedLinkChoice(s)).toBeNull()
    const broken = {
      getItem: () => {
        throw new Error('off')
      }
    }
    expect(rememberedLinkChoice(broken)).toBeNull()
  })

  it('names the link’s site', () => {
    expect(linkHost('https://docs.stripe.com/payments')).toBe('docs.stripe.com')
  })
})
