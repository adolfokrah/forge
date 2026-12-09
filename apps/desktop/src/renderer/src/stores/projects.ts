import { create } from 'zustand'
import { useUi } from './ui'
import type { PreviewStatus, Project, SetupStep, StepState } from '@shared/models'

type Setup = Record<SetupStep, StepState>

interface ProjectsState {
  projects: Project[]
  currentId: string | null
  setup: Record<string, Setup>
  preview: Record<string, PreviewStatus>
  logs: Record<string, string[]>
  error: string | null
  load: () => Promise<void>
  create: (prompt: string) => Promise<Project | null>
  openFolder: () => Promise<Project | null>
  open: (id: string) => void
}

const LOG_LIMIT = 500

export const useProjects = create<ProjectsState>((set, get) => ({
  projects: [],
  currentId: null,
  setup: {},
  preview: {},
  logs: {},
  error: null,

  load: async () => {
    const res = await window.forge.projects.list()
    if (res.success) set({ projects: res.data })
  },

  create: async (prompt) => {
    set({ error: null })
    const res = await window.forge.projects.create(prompt)
    if (!res.success) {
      set({ error: res.error.message })
      return null
    }
    const p = res.data
    set((s) => ({
      projects: [p, ...s.projects.filter((x) => x.id !== p.id)],
      currentId: p.id,
      setup: { ...s.setup, [p.id]: { files: 'done', install: 'pending', preview: 'pending' } }
    }))
    return p
  },

  openFolder: async () => {
    set({ error: null })
    const res = await window.forge.projects.openFolder()
    if (!res.success) {
      set({ error: res.error.message })
      return null
    }
    if (res.data) {
      const p = res.data
      set((s) => ({ projects: [p, ...s.projects.filter((x) => x.id !== p.id)], currentId: p.id }))
    }
    return res.data
  },

  open: (id) => {
    set({ currentId: id })
    // Asking for the status also restarts the preview if it is not running.
    void window.forge.preview.status(id).then((res) => {
      if (res.success) set((s) => ({ preview: { ...s.preview, [id]: res.data } }))
    })
    if (!get().setup[id])
      set((s) => ({
        setup: { ...s.setup, [id]: { files: 'done', install: 'pending', preview: 'pending' } }
      }))
  }
}))

/** Wires main-process push events into the store. Call once at startup; returns cleanup. */
export function subscribeProjectEvents(): () => void {
  const offs = [
    // A project was removed (here or elsewhere): refresh, and leave it if it was open.
    window.forge.projects.onChanged(async () => {
      await useProjects.getState().load()
      const { currentId, projects } = useProjects.getState()
      if (currentId && !projects.some((p) => p.id === currentId)) {
        useProjects.setState({ currentId: null })
        useUi.getState().go('home')
      }
    }),
    window.forge.projects.onSetup(({ projectId, step, state }) =>
      useProjects.setState((s) => ({
        setup: {
          ...s.setup,
          [projectId]: {
            ...(s.setup[projectId] ?? { files: 'done', install: 'pending', preview: 'pending' }),
            [step]: state
          }
        }
      }))
    ),
    window.forge.preview.onStatus(({ projectId, status }) =>
      useProjects.setState((s) => ({ preview: { ...s.preview, [projectId]: status } }))
    ),
    window.forge.preview.onLog(({ projectId, line }) =>
      useProjects.setState((s) => {
        const lines = [...(s.logs[projectId] ?? []), line].slice(-LOG_LIMIT)
        return { logs: { ...s.logs, [projectId]: lines } }
      })
    )
  ]
  return () => offs.forEach((off) => off())
}
