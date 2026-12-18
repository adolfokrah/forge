import type { PreviewTab } from '@shared/ipc-types'
import { isLocalOrigin } from '@shared/local-origin'

/**
 * Whether the tab showing can be annotated: the app's own tab while it runs, or a page on
 * this computer the person opened (localhost in a browser tab). Not other websites.
 */
export function canAnnotate(tab: PreviewTab | null, siteUrl: string | null): boolean {
  if (!tab || tab.site) return !!siteUrl
  return isLocalOrigin(tab.url)
}
