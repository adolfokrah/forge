import { describe, expect, it } from 'vitest'
import { isLocalOrigin } from './local-origin'

describe('isLocalOrigin', () => {
  it('knows dev servers on this computer', () => {
    expect(isLocalOrigin('http://localhost:5173/')).toBe(true)
    expect(isLocalOrigin('http://127.0.0.1:3000/pricing')).toBe(true)
  })

  it('leaves websites, look-alike hosts and blank tabs out', () => {
    expect(isLocalOrigin('https://stripe.com/')).toBe(false)
    expect(isLocalOrigin('http://localhost.evil.com/')).toBe(false)
    expect(isLocalOrigin('about:blank')).toBe(false)
    expect(isLocalOrigin('')).toBe(false)
  })
})
