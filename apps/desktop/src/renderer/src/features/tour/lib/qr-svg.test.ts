import { describe, expect, it } from 'vitest'
import { qrDataUrl } from './qr-svg'

describe('qrDataUrl', () => {
  it('is an SVG with a square per dark cell', () => {
    const url = qrDataUrl(7)
    expect(url.startsWith('data:image/svg+xml;base64,')).toBe(true)
    const svg = atob(url.split(',')[1])
    expect(svg).toContain('viewBox="0 0 25 25"')
    expect(svg).toContain('<rect x="0" y="0"')
  })
})
