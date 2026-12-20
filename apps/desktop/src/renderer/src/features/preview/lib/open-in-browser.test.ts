import { describe, expect, it } from 'vitest'
import type { PreviewTab } from '@shared/ipc-types'
import { pageToOpen } from './open-in-browser'

const tab = (url: string, site = false): PreviewTab => ({
  id: 2,
  site,
  title: '',
  url,
  loading: false,
  canGoBack: false,
  canGoForward: false
})

describe('pageToOpen', () => {
  it('opens the site from its own tab, once it runs', () => {
    expect(pageToOpen(tab('http://localhost:5173/', true), 'http://localhost:5173/')).toEqual({
      kind: 'site'
    })
    expect(pageToOpen(null, 'http://localhost:5173/')).toEqual({ kind: 'site' })
    expect(pageToOpen(tab('', true), null)).toBeNull()
  })

  it('opens the web page another tab is on, even with the app stopped', () => {
    expect(pageToOpen(tab('https://stripe.com/docs'), null)).toEqual({
      kind: 'page',
      url: 'https://stripe.com/docs'
    })
  })

  it('has nothing to open on a blank tab', () => {
    expect(pageToOpen(tab('about:blank'), 'http://localhost:5173/')).toBeNull()
    expect(pageToOpen(tab(''), null)).toBeNull()
  })
})
