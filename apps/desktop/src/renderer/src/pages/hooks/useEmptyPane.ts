import type { Tab, ToolTab } from '../lib/project-tabs'
import { useSiteTabs } from './useSiteTabs'
import { usePaneWhenEmpty } from './usePaneWhenEmpty'

/**
 * Whether the pane has anything open (the site's tab, a browser tab or a tool tab), and its
 * main tab to open when the person brings it back: the site, else Motion or Design.
 */
export function useEmptyPane({
  tools,
  show,
  siteClosed,
  openSite,
  opensOn
}: {
  /** The tool tabs in the row. */
  tools: ToolTab[]
  show: (t: Tab) => void
  siteClosed: boolean
  openSite: () => void
  /** The tab the project opens on (Motion, Design or the Preview). */
  opensOn: Tab
}): void {
  const site = useSiteTabs(show, siteClosed)
  const nothingOpen = tools.length === 0 && site.rowTabs.length === 0
  const openMain = (): void => {
    if (site.siteHidden) openSite()
    else if (opensOn !== 'preview') show(opensOn)
    else show('code')
  }
  usePaneWhenEmpty(nothingOpen, openMain)
}
