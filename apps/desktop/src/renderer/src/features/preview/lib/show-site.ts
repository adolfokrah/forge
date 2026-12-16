import { previewTab } from '@renderer/queries/preview'
import { useProjectTabsStore } from '@renderer/stores/project-tabs'
import { useUi } from '@renderer/stores/ui'

/** Opens the pane on the site's tab (the phone page for a mobile app), bringing it back if closed. */
export function showSite(projectId: string): void {
  const store = useProjectTabsStore.getState()
  if (store.byProject[projectId]?.siteClosed)
    store.update(projectId, (p) => ({ ...p, siteClosed: false }))
  previewTab('site', 0)
  useUi.getState().showTab('preview')
}
