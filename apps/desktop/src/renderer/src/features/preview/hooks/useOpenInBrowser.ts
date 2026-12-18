import type { PreviewTab } from '@shared/ipc-types'
import { openPreviewInBrowser } from '@renderer/queries/preview'
import { openInBrowser as openInSystemBrowser } from '@renderer/queries/mobile'
import { pageToOpen } from '../lib/open-in-browser'

/** "Open in your browser" for the tab showing: whether there's a page to open, and opening it. */
export function useOpenInBrowser(
  projectId: string,
  tab: PreviewTab | null,
  siteUrl: string | null
): { canOpen: boolean; open: () => void } {
  const page = pageToOpen(tab, siteUrl)
  return {
    canOpen: page !== null,
    open: () => {
      if (page?.kind === 'site') openPreviewInBrowser(projectId)
      else if (page?.kind === 'page') openInSystemBrowser(page.url)
    }
  }
}
