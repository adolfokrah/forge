import type { PreviewTab } from '@shared/ipc-types'
import { useCurrentProject } from '@renderer/queries/projects'
import { previewTab } from '@renderer/queries/preview'
import { usePreviewTabs } from '@renderer/features/preview/hooks/usePreviewTabs'
import { tabLabel } from '@renderer/features/preview/lib/tab-label'
import { siteTabLabel, type Tab } from '../lib/project-tabs'

/**
 * The pane row's browser tabs: the site's own tab (named after the project) and the pages
 * the site or the AI opened. Picking one shows the Preview at that tab.
 */
export function useSiteTabs(show: (t: Tab) => void): {
  tabs: PreviewTab[]
  active: number
  /** A tab's label: the project's Preview for the site's tab (or before any tab exists). */
  labelOf: (t: PreviewTab | null) => string
  pick: (id: number) => void
  close: (id: number) => void
  openNew: () => void
} {
  const { tabs, active } = usePreviewTabs()
  const project = useCurrentProject()
  return {
    tabs,
    active,
    labelOf: (t) => (!t || t.site ? siteTabLabel(project?.name) : tabLabel(t)),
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
