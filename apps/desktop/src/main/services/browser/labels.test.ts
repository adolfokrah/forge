import { describe, expect, it } from 'vitest'
import { browserLabel } from './labels'

describe('preview step labels', () => {
  it('words forge-browser actions plainly', () => {
    expect(browserLabel('forge-browser', 'browser_click', { element: 'Pricing' })).toBe(
      'Clicked “Pricing” in the preview'
    )
    expect(
      browserLabel('forge-browser', 'browser_navigate', { url: 'http://localhost:5173/about' })
    ).toBe('Opened /about in the preview')
    expect(browserLabel('forge-browser', 'browser_resize', { device: 'phone' })).toBe(
      'Checked the phone layout'
    )
  })
  it('falls back to the tool’s title', () => {
    expect(browserLabel('forge-browser', 'browser_take_screenshot', {})).toBe(
      'Looked at the preview'
    )
    expect(browserLabel('forge-browser', 'github_push', {})).toBe('Sent the changes to GitHub')
  })
  it('leaves other servers alone', () => {
    expect(browserLabel('neon', 'run_sql', {})).toBeNull()
  })
})
