import { describe, expect, it } from 'vitest'
import {
  addressToUrl,
  browserAddress,
  freshHeaders,
  onPreviewSite,
  outsideUrl,
  previewMayOpen,
  sameAddress,
  viewBounds
} from './view-rules'

describe('the live preview’s browser view', () => {
  it('opens the person’s site and https pages, nothing else', () => {
    expect(previewMayOpen('http://localhost:5173/#/checkout')).toBe(true)
    expect(previewMayOpen('http://127.0.0.1:4000/')).toBe(true)
    expect(previewMayOpen('https://shop.cashiar.app/p/KF0WJS0J')).toBe(true)
    expect(previewMayOpen('http://example.com/')).toBe(false)
    expect(previewMayOpen('file:///etc/passwd')).toBe(false)
    expect(previewMayOpen('javascript:alert(1)')).toBe(false)
    expect(previewMayOpen('not a url')).toBe(false)
  })

  it('says when it is outside the site', () => {
    expect(outsideUrl('https://checkout.paystack.com/x')).toBe('https://checkout.paystack.com/x')
    expect(outsideUrl('http://localhost:5173/')).toBeNull()
    expect(outsideUrl('about:blank')).toBeNull()
  })

  it('turns page pixels into window pixels', () => {
    expect(viewBounds({ x: 10.4, y: 20, width: 300.6, height: 200 }, 1)).toEqual({
      x: 10,
      y: 20,
      width: 301,
      height: 200
    })
    expect(viewBounds({ x: 10, y: 10, width: 100, height: 50 }, 1.5)).toEqual({
      x: 15,
      y: 15,
      width: 150,
      height: 75
    })
    expect(viewBounds({ x: -5, y: 0, width: 10, height: 10 }, 0)).toEqual({
      x: 0,
      y: 0,
      width: 10,
      height: 10
    })
  })

  it('turns what was typed in a tab into an address', () => {
    expect(addressToUrl('https://stripe.com/docs')).toBe('https://stripe.com/docs')
    expect(addressToUrl('  stripe.com/docs ')).toBe('https://stripe.com/docs')
    expect(addressToUrl('localhost:5173/menu')).toBe('http://localhost:5173/menu')
    expect(addressToUrl('ghana jollof recipe')).toBe(
      'https://www.google.com/search?q=ghana%20jollof%20recipe'
    )
    expect(addressToUrl('http://localhost:5173/menu')).toBe('http://localhost:5173/menu')
  })

  it('knows when an address is already open', () => {
    expect(sameAddress('https://stripe.com/docs', 'https://stripe.com/docs/')).toBe(true)
    expect(sameAddress('https://stripe.com/docs#pay', 'https://stripe.com/docs')).toBe(true)
    expect(sameAddress('http://localhost:5173/', 'http://localhost:5173')).toBe(true)
    expect(sameAddress('https://stripe.com/docs?a=1', 'https://stripe.com/docs')).toBe(false)
    expect(sameAddress('https://stripe.com/docs', 'https://stripe.com/pricing')).toBe(false)
    expect(sameAddress('https://a.com/', 'not a url')).toBe(false)
  })

  it('finds the site whichever local name its tab uses', () => {
    const home = 'http://localhost:5173/'
    expect(onPreviewSite('http://127.0.0.1:5173/changelog', home)).toBe(true)
    expect(onPreviewSite('http://[::1]:5173/', home)).toBe(true)
    expect(onPreviewSite('http://localhost:5173/about#team', home)).toBe(true)
    expect(onPreviewSite('http://127.0.0.1:3000/', home)).toBe(false)
    expect(onPreviewSite('https://stripe.com/', home)).toBe(false)
    expect(onPreviewSite('about:blank', home)).toBe(false)
  })

  it('opens what the tab shows in the person’s browser', () => {
    const home = 'http://localhost:5173/'
    expect(browserAddress('https://stripe.com/docs', home)).toBe('https://stripe.com/docs')
    expect(browserAddress('http://localhost:5173/menu', home)).toBe('http://localhost:5173/menu')
    expect(browserAddress('about:blank', home)).toBe(home)
    expect(browserAddress('', home)).toBe(home)
  })

  it('turns caching off for the person’s site only', () => {
    const h = {
      'cache-control': ['max-age=31536000,immutable'],
      ETag: ['"x"'],
      'Content-Type': ['text/js']
    }
    expect(freshHeaders('http://localhost:5173/src/App.tsx', h)).toEqual({
      'Content-Type': ['text/js'],
      'Cache-Control': ['no-store']
    })
    expect(freshHeaders('https://stripe.com/', h)).toBe(h)
    expect(freshHeaders('http://127.0.0.1:3000/', undefined)).toBeUndefined()
  })
})
