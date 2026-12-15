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

const STRIPE = 'https://dashboard.stripe.com/test/apikeys'

describe('where links open', () => {
  it('asks each time until a site’s choice is remembered, and can forget it', () => {
    const s = memory()
    expect(rememberedLinkChoice(STRIPE, s)).toBeNull()
    rememberLinkChoice('forge', STRIPE, s)
    expect(rememberedLinkChoice('https://dashboard.stripe.com/other', s)).toBe('forge')
    // Only that site.
    expect(rememberedLinkChoice('https://example.com', s)).toBeNull()
    rememberLinkChoice('external', 'https://example.com', s)
    expect(rememberedLinkChoice('https://example.com/a', s)).toBe('external')
    expect(rememberedLinkChoice(STRIPE, s)).toBe('forge')
    rememberLinkChoice(null, null, s)
    expect(rememberedLinkChoice(STRIPE, s)).toBeNull()
  })

  it('still honours one choice for every link, kept before choices were per site', () => {
    const s = memory()
    s.setItem('forge.linkOpen', 'external')
    expect(rememberedLinkChoice(STRIPE, s)).toBe('external')
    rememberLinkChoice('forge', STRIPE, s)
    expect(rememberedLinkChoice(STRIPE, s)).toBe('forge')
    rememberLinkChoice(null, null, s)
    expect(rememberedLinkChoice('https://example.com', s)).toBeNull()
  })

  it('ignores anything else stored there, and storage that fails', () => {
    const s = memory()
    s.setItem('forge.linkOpen', 'somewhere')
    s.setItem('forge.linkOpenSites', 'not json')
    expect(rememberedLinkChoice(STRIPE, s)).toBeNull()
    const broken = {
      getItem: () => {
        throw new Error('off')
      }
    }
    expect(rememberedLinkChoice(STRIPE, broken)).toBeNull()
  })

  it('names the link’s site', () => {
    expect(linkHost('https://docs.stripe.com/payments')).toBe('docs.stripe.com')
  })
})
