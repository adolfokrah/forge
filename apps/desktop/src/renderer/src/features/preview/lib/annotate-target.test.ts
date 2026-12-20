import { describe, expect, it } from 'vitest'
import type { PreviewTab } from '@shared/ipc-types'
import { canAnnotate } from './annotate-target'

const tab = (url: string, site = false): PreviewTab => ({
  id: 3,
  site,
  title: '',
  url,
  loading: false,
  canGoBack: false,
  canGoForward: false
})

describe('canAnnotate', () => {
  it('annotates the app’s own tab while it runs', () => {
    expect(canAnnotate(tab('http://127.0.0.1:5173/', true), 'http://localhost:5173/')).toBe(true)
    expect(canAnnotate(null, null)).toBe(false)
  })

  it('annotates localhost opened in a browser tab, even with the app stopped', () => {
    expect(canAnnotate(tab('http://localhost:3000/'), null)).toBe(true)
  })

  it('leaves other websites and blank tabs alone', () => {
    expect(canAnnotate(tab('https://stripe.com/'), 'http://localhost:5173/')).toBe(false)
    expect(canAnnotate(tab('about:blank'), 'http://localhost:5173/')).toBe(false)
  })
})
