import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { FRESH_PANE, type PaneTabs } from '@renderer/pages/lib/project-tabs'

/**
 * Each project's pane tabs (which shows, which are in the row), remembered per project
 * across launches: a project opens with the tabs the person had open in it, and a new
 * project with none.
 */
export const useProjectTabsStore = create<{
  byProject: Record<string, PaneTabs>
  update: (projectId: string, change: (pane: PaneTabs) => PaneTabs) => void
}>()(
  persist(
    (set) => ({
      byProject: {},
      update: (projectId, change) =>
        set((s) => ({
          byProject: { ...s.byProject, [projectId]: change(s.byProject[projectId] ?? FRESH_PANE) }
        }))
    }),
    { name: 'forge.project-tabs', partialize: (s) => ({ byProject: s.byProject }) }
  )
)
