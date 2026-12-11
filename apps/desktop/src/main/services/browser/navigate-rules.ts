import { isLocalOrigin } from '../../app/local-origin'
import { previewMayOpen } from '../preview/view-rules'

// Where browser_navigate goes, kept free of Electron so it's tested on its own.

export type NavigateTarget = { open: 'here' | 'new-tab'; href: string } | { refuse: string }

/**
 * `url` (a page of the site like "/menu", or a full address) from the tab at `base`:
 * here, or, for another website asked for from the site's own tab, a new tab so the
 * site keeps its tab. Never files, custom schemes or plain-http websites.
 */
export function navigateTarget(base: string, url: string, onSite: boolean): NavigateTarget {
  let target: URL
  try {
    target = new URL(url, base)
  } catch {
    return { refuse: 'Give a page like "/menu" or a full https address.' }
  }
  if (!previewMayOpen(target.href)) return { refuse: 'Forge only opens https pages and the site.' }
  return { open: onSite && !isLocalOrigin(target.href) ? 'new-tab' : 'here', href: target.href }
}
