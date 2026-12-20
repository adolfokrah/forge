import { describe, expect, it } from 'vitest'
import { tabLabel } from './tab-label'
import type { PreviewTab } from '@shared/ipc-types'

const tab = (over: Partial<PreviewTab>): PreviewTab => ({
  id: 2,
  site: false,
  title: '',
  url: '',
  loading: false,
  canGoBack: false,
  canGoForward: false,
  ...over
})

describe('preview tab labels', () => {
  it('uses the page title', () => {
    expect(tabLabel(tab({ title: 'Cashiar | Pay', url: 'https://shop.cashiar.app/p/1' }))).toBe(
      'Cashiar | Pay'
    )
  })

  it('falls back to the host, or "New tab"', () => {
    expect(
      tabLabel(tab({ title: 'https://stripe.com/docs', url: 'https://stripe.com/docs' }))
    ).toBe('stripe.com')
    expect(tabLabel(tab({ url: 'about:blank' }))).toBe('New tab')
  })

  it('names the site’s tab like any other: its title, else its local address', () => {
    expect(tabLabel(tab({ site: true, url: 'http://localhost:5173/' }))).toBe('localhost:5173')
    expect(tabLabel(tab({ site: true, title: 'Hill Field Hotel' }))).toBe('Hill Field Hotel')
  })
})
