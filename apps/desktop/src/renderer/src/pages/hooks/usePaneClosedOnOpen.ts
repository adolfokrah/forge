import { useEffect } from 'react'
import { useUi } from '@renderer/stores/ui'
import { useProjectTabsStore } from '@renderer/stores/project-tabs'
import { hasOpenTabs } from '../lib/project-tabs'

/** The project the pane was last set up for (kept while Forge runs, across page changes). */
let shownFor: string | null = null

/**
 * Opening another project sets the pane: shown when that project has tabs open from last
 * time, else closed (the chat alone). Coming back to the same project (from Settings,
 * Projects or Home) leaves the pane as it was.
 */
export function usePaneClosedOnOpen(projectId: string): void {
  useEffect(() => {
    if (shownFor === projectId) return
    shownFor = projectId
    const pane = useProjectTabsStore.getState().byProject[projectId]
    useUi.getState().setPaneHidden(!pane || !hasOpenTabs(pane))
  }, [projectId])
}
