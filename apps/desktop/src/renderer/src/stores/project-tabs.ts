import { create } from 'zustand'
import { FRESH_PANE, type PaneTabs } from '@renderer/pages/lib/project-tabs'

/**
 * Each project's pane tabs (which shows, which are in the row), kept while Forge runs, so
 * leaving a project for Projects or Settings and coming back finds the same tabs.
 */
export const useProjectTabsStore = create<{
  byProject: Record<string, PaneTabs>
  update: (projectId: string, change: (pane: PaneTabs) => PaneTabs) => void
}>()((set) => ({
  byProject: {},
  update: (projectId, change) =>
    set((s) => ({
      byProject: { ...s.byProject, [projectId]: change(s.byProject[projectId] ?? FRESH_PANE) }
    }))
}))
