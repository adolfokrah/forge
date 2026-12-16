import { previewTab } from '@renderer/queries/preview'
import { useProjectTabsStore } from '@renderer/stores/project-tabs'
import { useUi } from '@renderer/stores/ui'

/** Opens the pane on the site's tab (the phone page for a mobile app), bringing it back if closed. */
export function showSite(projectId: string): void {
  reopenSite(projectId)
  previewTab('site', 0)
  useUi.getState().showTab('preview')
}

/**
 * The AI is using the browser: the pane shows on the tab it's working in (a page it opened
 * in another tab stays the one showing), with the site's tab back in the row if it was closed.
 */
export function showBrowser(projectId: string): void {
  reopenSite(projectId)
  useUi.getState().showTab('preview')
}

function reopenSite(projectId: string): void {
  const store = useProjectTabsStore.getState()
  if (store.byProject[projectId]?.siteClosed)
    store.update(projectId, (p) => ({ ...p, siteClosed: false }))
}
