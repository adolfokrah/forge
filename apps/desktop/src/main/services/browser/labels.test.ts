import { describe, expect, it } from 'vitest'
import { browserLabel } from './labels'

describe('preview step labels', () => {
  it('words forge-browser actions plainly', () => {
    expect(browserLabel('forge-browser', 'click', { text: 'Pricing' })).toBe(
      'Clicked “Pricing” in the preview'
    )
    expect(browserLabel('forge-browser', 'go', { path: '/about' })).toBe('Opened /about')
    expect(browserLabel('forge-browser', 'resize', { device: 'phone' })).toBe(
      'Checked the phone layout'
    )
  })
  it('leaves other servers alone', () => {
    expect(browserLabel('neon', 'run_sql', {})).toBeNull()
  })
})
