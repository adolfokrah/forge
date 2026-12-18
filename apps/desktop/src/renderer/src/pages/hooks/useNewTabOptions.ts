import type { IconName } from '@renderer/lib/icons'
import { IS_MAC } from '@renderer/lib/osWords'
import { keysFor } from '@renderer/features/settings/lib/shortcuts'
import { TOOL_TABS, type Tab, type ToolTab } from '../lib/project-tabs'
import { TAB_SHORTCUTS } from '../lib/tab-shortcuts'
import { useSiteTabs } from './useSiteTabs'

/** One tab the person can open: from "+" in the row, or the list in an empty pane. */
export interface NewTabOption {
  id: string
  icon: IconName
  label: string
  /** Browser tabs (a new one, the site's) come first; tool tabs after a line. */
  group: 'browser' | 'tool'
  /** Its keyboard shortcut as shown (⇧ ⌘ B, or ⇧ Ctrl B), if it has one. */
  keys?: string[]
  open: () => void
}

/**
 * The tabs that can be opened now: a browser tab, a new terminal, and the closed tool tabs
 * (Code, History, Design, Motion, Analytics). A browser tab is the app's own tab (at its
 * address) while that one is closed, else a blank one; a desktop app has no address, so
 * always a blank one.
 * `openTab` opens any of them by id, also one already in the row (for the shortcuts);
 * false when the project has no such tab.
 */
export function useNewTabOptions({
  show,
  siteClosed,
  openSite,
  open: openTools,
  closed,
  openTerminal
}: {
  show: (t: Tab) => void
  siteClosed: boolean
  openSite: () => void
  /** The tool tabs in the row. */
  open: ToolTab[]
  /** The tool tabs not in the row. */
  closed: ToolTab[]
  /** Opens a new terminal tab. */
  openTerminal: () => void
}): { options: NewTabOption[]; openTab: (id: string) => boolean } {
  const site = useSiteTabs(show, siteClosed)
  const openBrowser = (): void => (site.siteHidden && !site.isDesktop ? openSite() : site.openNew())
  const base: Omit<NewTabOption, 'keys'>[] = [
    { id: 'browser', icon: 'globe', label: 'Browser tab', group: 'browser', open: openBrowser },
    { id: 'terminal', icon: 'terminal', label: 'Terminal', group: 'tool', open: openTerminal },
    ...TOOL_TABS.filter((t) => closed.includes(t.id)).map((t) => ({
      id: t.id,
      icon: t.icon,
      label: t.label,
      group: 'tool' as const,
      open: () => show(t.id)
    }))
  ]
  const options: NewTabOption[] = base.map((o) => ({
    ...o,
    keys: TAB_SHORTCUTS[o.id] && keysFor([TAB_SHORTCUTS[o.id]], IS_MAC)[0]
  }))

  const openTab = (id: string): boolean => {
    if (id === 'browser') openBrowser()
    else if (id === 'terminal') openTerminal()
    else {
      const tool = TOOL_TABS.find((t) => t.id === id)
      if (!tool || (!closed.includes(tool.id) && !openTools.includes(tool.id))) return false
      show(tool.id)
    }
    return true
  }
  return { options, openTab }
}
