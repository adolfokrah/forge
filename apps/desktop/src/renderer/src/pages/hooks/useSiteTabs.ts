import type { PreviewTab } from '@shared/ipc-types'
import { useCurrentProject } from '@renderer/queries/projects'
import { previewTab } from '@renderer/queries/preview'
import { useProjects } from '@renderer/stores/projects'
import { useProjectApps } from '@renderer/queries/mobile'
import { usePreviewTabs } from '@renderer/features/preview/hooks/usePreviewTabs'
import { tabLabel } from '@renderer/features/preview/lib/tab-label'
import { hasAppKind, siteAvailable, type Tab } from '../lib/project-tabs'

/**
 * The pane row's browser tabs: the site's (its local address, while the project has a site
 * and the person hasn't closed it) and the pages opened in other tabs. Each is named after
 * its page; picking one shows it.
 */
export function useSiteTabs(
  show: (t: Tab) => void,
  siteClosed: boolean
): {
  /** The tabs the row shows; `null` stands in for the site's tab before it opens. */
  rowTabs: (PreviewTab | null)[]
  active: number
  /** A browser tab other than the site's, to show when the site's tab closes. */
  otherTab: number | null
  /** The site's tab can be brought back from "+". */
  siteHidden: boolean
  siteLabel: string
  /** A desktop app: it runs in its own window, not at an address. */
  isDesktop: boolean
  /** It runs a mobile app (published to the stores). */
  hasPhone: boolean
  /** It runs a website (published to the web). */
  hasWebsite: boolean
  /**
   * The preview is about the site: its own tab is open, or it isn't running (no tab yet),
   * rather than another page in the browser next to it.
   */
  siteShowing: boolean
  /** A website or app to run, save and publish (not a design or video project). */
  hasApp: boolean
  labelOf: (t: PreviewTab | null) => string
  pick: (id: number) => void
  close: (id: number) => void
  openNew: () => void
} {
  const { tabs, active } = usePreviewTabs()
  const project = useCurrentProject()
  const status = useProjects((s) => (project ? s.preview[project.id] : undefined))
  const hasSite = siteAvailable(project?.kind, status?.state)
  const showSite = hasSite && !siteClosed
  const others = tabs.filter((t) => !t.site)
  const siteTab = tabs.find((t) => t.site)
  // The site's tab while it runs (the browser view main opens for it). A desktop app runs in
  // its own window, so its tab (Show app, Restart) stands in without one; a website or
  // mobile app has no tab until it runs, so nothing in the row can't be typed into.
  const isDesktop = project?.kind === 'desktop'
  const siteRow = siteTab ?? (isDesktop ? null : undefined)
  const rowTabs: (PreviewTab | null)[] = [
    ...(showSite && siteRow !== undefined ? [siteRow] : []),
    ...others
  ]
  const apps = useProjectApps(project?.id ?? '')
  const hasPhone = apps?.phone ?? project?.kind === 'mobile'
  const hasWebsite = apps?.website ?? (project?.kind !== 'mobile' && project?.kind !== 'desktop')
  // A mobile app alone shows its QR code page in the site's tab; a desktop app, its window.
  const siteLabel =
    project?.kind === 'desktop' ? 'Your app' : hasWebsite ? 'Your site' : 'Open on your phone'
  return {
    rowTabs,
    active,
    otherTab: others.find((t) => t.id === active)?.id ?? others[0]?.id ?? null,
    siteHidden: hasSite && siteClosed,
    siteLabel,
    isDesktop,
    hasPhone,
    hasWebsite,
    siteShowing: !siteTab || siteTab.id === active,
    hasApp: hasAppKind(project?.kind),
    labelOf: (t) => (t ? tabLabel(t) : siteLabel),
    pick: (id) => {
      show('preview')
      if (id !== active) previewTab('switch', id)
    },
    close: (id) => previewTab('close', id),
    openNew: () => {
      show('preview')
      previewTab('new', 0)
    }
  }
}
