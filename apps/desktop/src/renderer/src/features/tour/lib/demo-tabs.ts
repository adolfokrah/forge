import type { IconName } from '@renderer/lib/icons'

/** Which tab of the pretend pane shows. */
export type DemoTabId = 'site' | 'artifacts' | 'motion' | 'phone'

/** A tab in the pretend window's pane. */
export interface DemoTab {
  id: DemoTabId
  label: string
  icon: IconName
  /** A browser tab (the site, the phone page): it has an address bar. */
  browser: boolean
}

/** The site's tab: a plain browser tab, named after the page it shows. */
export const SITE_TITLE = 'Crumb & Co.'
/** The phone page's tab, named after its page. */
export const PHONE_TITLE = 'Open on your phone'

/** Every tab a clip can open, as the row draws it. */
const TABS: Record<DemoTabId, Omit<DemoTab, 'label'> & { label?: string }> = {
  site: { id: 'site', icon: 'globe', browser: true },
  artifacts: { id: 'artifacts', label: 'Design', icon: 'layout', browser: false },
  motion: { id: 'motion', label: 'Motion', icon: 'film', browser: false },
  phone: { id: 'phone', label: PHONE_TITLE, icon: 'globe', browser: true }
}

/**
 * The pane's tabs: only the ones opened so far, in the order they were opened (a new
 * project opens with none; each joins at the end of the row).
 */
export function rowTabs(open: DemoTabId[], siteTitle = SITE_TITLE): DemoTab[] {
  return open.map((id) => ({ ...TABS[id], label: TABS[id].label ?? siteTitle }))
}
