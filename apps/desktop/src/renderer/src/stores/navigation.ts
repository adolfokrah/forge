import { create } from 'zustand'
import { useProjects } from '@renderer/stores/projects'
import { useUi } from '@renderer/stores/ui'
import { queryClient } from '@renderer/lib/query'
import { projectsKey } from '@renderer/queries/projects'
import type { Project } from '@shared/models'
import {
  EMPTY_HISTORY,
  step,
  visit,
  type History,
  type Place
} from '@renderer/features/navigation/lib/history'

interface NavState {
  history: History
  /** True while going back or forward, so that move isn't recorded as a new place. */
  moving: boolean
  record: (place: Place) => void
  go: (by: -1 | 1) => void
}

/** Whether the place can still be shown: a project's page needs the project to exist. */
export function exists(place: Place): boolean {
  if (place.page !== 'project') return true
  const projects = queryClient.getQueryData<Project[]>(projectsKey) ?? []
  return projects.some((p) => p.id === place.projectId)
}

/** Where the app is now. */
export function here(): Place {
  const { page, settingsPick, projectPage } = useUi.getState()
  const { currentId } = useProjects.getState()
  return {
    page,
    projectId: page === 'project' ? currentId : null,
    projectPage: page === 'project' ? projectPage : null,
    settingsPage: page === 'settings' ? (settingsPick?.id ?? null) : null
  }
}

export const useNav = create<NavState>()((set, get) => ({
  history: EMPTY_HISTORY,
  moving: false,
  record: (place) => set((s) => ({ history: visit(s.history, place) })),
  go: (by) => {
    const next = step(get().history, by, exists)
    if (!next) return
    set({ history: next.history, moving: true })
    if (next.place.projectId) {
      useProjects.getState().open(next.place.projectId)
      useUi.setState({ projectPage: next.place.projectPage })
    }
    useUi.setState({
      page: next.place.page,
      ...(next.place.settingsPage
        ? {
            settingsPick: {
              id: next.place.settingsPage,
              request: useUi.getState().settingsSection?.n ?? null
            }
          }
        : {})
    })
    set({ moving: false })
  }
}))
