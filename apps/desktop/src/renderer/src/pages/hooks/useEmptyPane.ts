import type { Tab, ToolTab } from '../lib/project-tabs'
import { useSiteTabs } from './useSiteTabs'

/**
 * Whether the pane has nothing to show: no browser tab (the site's or another) or terminal,
 * and either no tool tab either or the Preview showing; or a terminal showing that has
 * closed. It then lists the tabs it can open.
 */
export function useEmptyPane({
  tools,
  tab,
  show,
  siteClosed,
  terminalCount
}: {
  /** The tool tabs in the row. */
  tools: ToolTab[]
  tab: Tab
  show: (t: Tab) => void
  siteClosed: boolean
  terminalCount: number
}): boolean {
  const site = useSiteTabs(show, siteClosed)
  if (tab === 'terminal') return terminalCount === 0
  return (
    site.rowTabs.length === 0 && terminalCount === 0 && (tab === 'preview' || tools.length === 0)
  )
}
