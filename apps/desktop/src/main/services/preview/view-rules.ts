import { isLocalOrigin } from '@shared/local-origin'
import type { Rect } from './rect'

// Rules for the live preview's browser view (preview-view.ts), kept free of Electron so
// they're tested on their own (view-rules.test.ts).

/**
 * Where the preview may go: the person's site (any local dev server) or https pages (a
 * checkout's payment page, a sign-in). Never files, custom schemes or plain-http sites.
 */
export function previewMayOpen(url: string): boolean {
  if (isLocalOrigin(url)) return true
  try {
    return new URL(url).protocol === 'https:'
  } catch {
    return false
  }
}

/** The other website the preview is on, or null while it shows the person's own site. */
export function outsideUrl(url: string): string | null {
  return isLocalOrigin(url) || url === 'about:blank' || url === '' ? null : url
}

/**
 * The view's place in Forge's window, in window pixels: the renderer measures in page
 * pixels, which Forge's own zoom scales. Rounded, never negative, never empty-but-shown.
 */
export function viewBounds(r: Rect, zoom: number): Rect {
  const z = Number.isFinite(zoom) && zoom > 0 ? zoom : 1
  return {
    x: Math.max(0, Math.round(r.x * z)),
    y: Math.max(0, Math.round(r.y * z)),
    width: Math.max(0, Math.round(r.width * z)),
    height: Math.max(0, Math.round(r.height * z))
  }
}

/**
 * What the person typed in a tab's address field, as an address: a full address as is,
 * a local server ("localhost:5173") with http://, a bare host ("stripe.com/docs") with
 * https://, anything else a web search.
 */
export function addressToUrl(typed: string): string {
  const t = typed.trim()
  if (/^https?:\/\//i.test(t)) return t
  if (/^(localhost|127\.0\.0\.1)(:\d+)?(\/.*)?$/i.test(t)) return `http://${t}`
  if (!/\s/.test(t) && /^[\w-]+(\.[\w-]+)+(:\d+)?(\/.*)?$/.test(t)) return `https://${t}`
  return `https://www.google.com/search?q=${encodeURIComponent(t)}`
}

/**
 * Whether two addresses are the same page, for "already open in a tab": same site and
 * path (a trailing / or not) and query; the #section doesn't count.
 */
export function sameAddress(a: string, b: string): boolean {
  try {
    const x = new URL(a)
    const y = new URL(b)
    const path = (u: URL): string => u.pathname.replace(/\/+$/, '') || '/'
    return x.origin === y.origin && path(x) === path(y) && x.search === y.search
  } catch {
    return false
  }
}

const LOOPBACK = new Set(['localhost', '127.0.0.1', '[::1]'])

/**
 * Whether `url` is on the site at `previewUrl`. A local server answers as localhost,
 * 127.0.0.1 and [::1] alike (Forge itself shows 127.0.0.1 as localhost), so those count
 * as one site on the same port; anything else needs the same origin.
 */
export function onPreviewSite(url: string, previewUrl: string): boolean {
  try {
    const a = new URL(url)
    const b = new URL(previewUrl)
    if (a.origin === b.origin) return true
    return (
      a.protocol === b.protocol &&
      a.port === b.port &&
      LOOPBACK.has(a.hostname) &&
      LOOPBACK.has(b.hostname)
    )
  } catch {
    return false
  }
}

/**
 * What "Open in your browser" opens: the tab's address when it's a web page (https, or
 * the person's own site), else the site's home page.
 */
export function browserAddress(tabUrl: string, home: string): string {
  return isLocalOrigin(tabUrl) || /^https:\/\//.test(tabUrl) ? tabUrl : home
}

/**
 * A response's headers with caching turned off, for the person's own (local) site: the AI
 * changes its files under it, so a reload must always fetch them again. Other sites keep theirs.
 */
export function freshHeaders(
  url: string,
  headers: Record<string, string[]> | undefined
): Record<string, string[]> | undefined {
  if (!headers || !isLocalOrigin(url)) return headers
  const kept = Object.fromEntries(
    Object.entries(headers).filter(
      ([k]) => !/^(cache-control|expires|etag|last-modified)$/i.test(k)
    )
  )
  return { ...kept, 'Cache-Control': ['no-store'] }
}
