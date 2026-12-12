import { describe, expect, it } from 'vitest'
import { cleanDomain, isDomain, nameFromDomain } from './own-domain'

describe('publishing onto your own domain', () => {
  it('tidies what was typed', () => {
    expect(cleanDomain(' https://WWW.Bakery.com/menu ')).toBe('www.bakery.com')
    expect(cleanDomain('bakery.com.')).toBe('bakery.com')
  })

  it('knows a domain from something else', () => {
    expect(isDomain('www.bakery.com')).toBe(true)
    expect(isDomain('bakery.co.uk')).toBe(true)
    expect(isDomain('bakery')).toBe(false)
    expect(isDomain('bakery.c')).toBe(false)
    expect(isDomain('-bad-.com')).toBe(false)
  })

  it('derives the free address', () => {
    expect(nameFromDomain('www.bakery.com')).toBe('bakery')
    expect(nameFromDomain('bakery.co.uk')).toBe('bakery')
    expect(nameFromDomain('shop.bakery.com')).toBe('shop-bakery')
    expect(nameFromDomain('www.my_bakery.io')).toBe('my-bakery')
    expect(nameFromDomain('')).toBe('my-site')
  })
})
