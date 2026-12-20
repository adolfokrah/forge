import { create } from 'zustand'
import { useProjects } from '@renderer/stores/projects'
import { useUi } from '@renderer/stores/ui'
import { queryClient } from '@renderer/lib/query'
import { projectsKey } from '@renderer/queries/projects'
import { wantedSection } from '@renderer/features/settings/lib/settings-nav'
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
  if (!place.projectId) return true
  const projects = queryClient.getQueryData<Project[]>(projectsKey) ?? []
  return projects.some((p) => p.id === place.projectId)
}

/** Where the app is now. */
export function here(): Place {
  const { page, settingsPick, settingsSection, projectPage, beforeSettings } = useUi.getState()
  const { currentId } = useProjects.getState()
  // Settings opened from a project shows that project's own settings, so it belongs to the place.
  const inProject = page === 'project' || (page === 'settings' && beforeSettings === 'project')
  return {
    page,
    projectId: inProject ? currentId : null,
    projectPage: page === 'project' ? projectPage : null,
    settingsPage: page === 'settings' ? wantedSection(settingsPick, settingsSection) : null,
    returnTo: page === 'settings' ? beforeSettings : null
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
    const { place } = next
    if (place.projectId) useProjects.getState().open(place.projectId)
    useUi.setState({
      page: place.page,
      ...(place.page === 'project' ? { projectPage: place.projectPage } : {}),
      ...(place.page === 'settings'
        ? {
            beforeSettings: place.returnTo ?? 'home',
            ...(place.settingsPage
              ? {
                  settingsPick: {
                    id: place.settingsPage,
                    request: useUi.getState().settingsSection?.n ?? null
                  }
                }
              : {})
          }
        : {})
    })
    // After the store updates above have been seen (they are read in a microtask), not before.
    queueMicrotask(() => set({ moving: false }))
  }
}))
