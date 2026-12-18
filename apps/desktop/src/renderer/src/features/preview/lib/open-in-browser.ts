import type { PreviewTab } from '@shared/ipc-types'

/** What "Open in your browser" opens: the site, the web page a tab is on, or nothing. */
export type PageToOpen = { kind: 'site' } | { kind: 'page'; url: string } | null

/**
 * The page "Open in your browser" opens for the tab showing: the site's own tab opens the
 * site while it runs; any other tab opens the web page it's on (a blank tab has none).
 */
export function pageToOpen(tab: PreviewTab | null, siteUrl: string | null): PageToOpen {
  if (!tab || tab.site) return siteUrl ? { kind: 'site' } : null
  return /^https?:\/\//i.test(tab.url) ? { kind: 'page', url: tab.url } : null
}
