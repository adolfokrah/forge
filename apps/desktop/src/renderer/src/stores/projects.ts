import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { useUi } from './ui'
import type {
  PreviewStatus,
  Project,
  SetupStep,
  SiteLogLine,
  StepState,
  TailState
} from '@shared/models'
import { queryClient } from '@renderer/lib/query'
import { projectsKey } from '@renderer/queries/projects'

type Setup = Record<SetupStep, StepState>

interface ProjectsState {
  /**
   * The open project (the last one opened, also after a restart: Forge reopens it).
   * The list itself is a query (queries/projects.ts).
   */
  currentId: string | null
  setup: Record<string, Setup>
  /** Why a setup step failed, per project. */
  setupError: Record<string, string>
  preview: Record<string, PreviewStatus>
  /** Every line of the project's preview log, all tabs together (for the AI and fixes). */
  logs: Record<string, string[]>
  /** The same lines by Logs tab: the website's server, the mobile app, publishing, others. */
  logTabs: Record<string, Record<string, string[]>>
  /** The live site's log (while its tail is on), and the tail connection itself. */
  siteLogs: Record<string, SiteLogLine[]>
  tail: Record<string, TailState>
  clearSiteLogs: (id: string) => void
  /** The step a publish is at, per project; absent when none is running. */
  publishing: Record<string, string>
  setPublishing: (id: string, step: string | null) => void
  /** A project Forge just made: open it, with its first setup steps still to come. */
  started: (id: string) => void
  open: (id: string) => void
  /** Asks main for the preview's status again (which also restarts a stopped preview). */
  refreshPreview: (id: string) => void
}

const LOG_LIMIT = 500
/** The Logs tab of lines that don't name one: the website's server. */
export const SERVER_TAB = 'Server'
const FIRST_STEPS: Setup = { files: 'done', install: 'pending', preview: 'pending' }

/** Which project is open, plus each project's setup steps, preview status and logs. */
export const useProjects = create<ProjectsState>()(
  persist(
    (set) => ({
      currentId: null,
      setup: {},
      preview: {},
      setupError: {},
      logs: {},
      logTabs: {},
      siteLogs: {},
      tail: {},

      clearSiteLogs: (id) => set((s) => ({ siteLogs: { ...s.siteLogs, [id]: [] } })),
      publishing: {},
      setPublishing: (id, step) =>
        set((s) => {
          const publishing = { ...s.publishing }
          if (step) publishing[id] = step
          else delete publishing[id]
          return { publishing }
        }),

      started: (id) => set((s) => ({ currentId: id, setup: { ...s.setup, [id]: FIRST_STEPS } })),

      refreshPreview: (id) => {
        void window.forge.preview.status(id).then((res) => {
          if (res.success) set((s) => ({ preview: { ...s.preview, [id]: res.data } }))
        })
      },

      open: (id) => {
        set({ currentId: id })
        // Asking for the status also restarts the preview if it is not running.
        useProjects.getState().refreshPreview(id)
        // No setup steps here: they start when main reports setup work (a new project), so
        // a project that's long set up doesn't show "Setting up".
      }
    }),
    // Only which project was open is kept; the rest comes from main again.
    { name: 'forge.projects', partialize: (s) => ({ currentId: s.currentId }) }
  )
)

/** Wires main-process push events into the store. Call once at startup; returns cleanup. */
export function subscribeProjectEvents(): () => void {
  const offs = [
    // A project was removed (here or elsewhere): refresh, and leave it if it was open.
    window.forge.projects.onChanged(async () => {
      await queryClient.invalidateQueries({ queryKey: projectsKey })
      const projects = queryClient.getQueryData<Project[]>(projectsKey) ?? []
      const { currentId } = useProjects.getState()
      if (currentId && !projects.some((p) => p.id === currentId)) {
        useProjects.setState({ currentId: null })
        useUi.getState().go('home')
      }
    }),
    window.forge.projects.onSetup(({ projectId, step, state, message }) =>
      useProjects.setState((s) => ({
        setupError:
          state === 'failed' && message ? { ...s.setupError, [projectId]: message } : s.setupError,
        setup: {
          ...s.setup,
          [projectId]: {
            ...(s.setup[projectId] ?? FIRST_STEPS),
            [step]: state
          }
        }
      }))
    ),
    window.forge.preview.onStatus(({ projectId, status }) =>
      useProjects.setState((s) => ({ preview: { ...s.preview, [projectId]: status } }))
    ),
    window.forge.preview.onLog(({ projectId, line, stream = SERVER_TAB }) =>
      useProjects.setState((s) => {
        const lines = [...(s.logs[projectId] ?? []), line].slice(-LOG_LIMIT)
        const tabs = s.logTabs[projectId] ?? {}
        const tab = [...(tabs[stream] ?? []), line].slice(-LOG_LIMIT)
        return {
          logs: { ...s.logs, [projectId]: lines },
          logTabs: { ...s.logTabs, [projectId]: { ...tabs, [stream]: tab } }
        }
      })
    ),
    window.forge.hosting.onSiteLog(({ projectId, line }) =>
      useProjects.setState((s) => {
        const lines = [...(s.siteLogs[projectId] ?? []), line].slice(-LOG_LIMIT)
        return { siteLogs: { ...s.siteLogs, [projectId]: lines } }
      })
    ),
    window.forge.hosting.onProgress(({ projectId, step }) =>
      useProjects.getState().setPublishing(projectId, step || null)
    ),
    window.forge.hosting.onTail(({ projectId, status }) =>
      useProjects.setState((s) => ({ tail: { ...s.tail, [projectId]: status } }))
    )
  ]
  return () => offs.forEach((off) => off())
}
