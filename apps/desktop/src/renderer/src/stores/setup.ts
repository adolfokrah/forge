import { create } from 'zustand'
import type { Installable, SetupProgress, ToolStatus } from '@shared/models'
import { useAgents } from './agents'

type Target = SetupProgress['target']

export const ONBOARDED = 'forge.onboarded'

/** Skip onboarding on later launches when everything is still in place. */
export function wasOnboarded(): boolean {
  try {
    return localStorage.getItem(ONBOARDED) === '1'
  } catch {
    return false
  }
}

interface SetupState {
  tools: ToolStatus[] | null
  progress: Partial<Record<Target, SetupProgress>>
  checkTools: () => Promise<void>
  install: (target: Installable) => Promise<void>
  signIn: (agent: 'claude' | 'codex') => Promise<void>
}

export const useSetup = create<SetupState>((set) => ({
  tools: null,
  progress: {},
  checkTools: async () => {
    const res = await window.forge.setup.tools()
    if (res.success) set({ tools: res.data })
  },
  install: async (target) => {
    set((s) => ({
      progress: {
        ...s.progress,
        [target]: { target, state: 'running', percent: null, message: 'Starting…' }
      }
    }))
    await window.forge.setup.install(target)
  },
  signIn: async (agent) => {
    await window.forge.setup.signIn(agent)
  }
}))

/** True when everything Forge needs is in place. */
export function setupComplete(tools: ToolStatus[] | null, agentsReady: boolean): boolean {
  return !!tools && tools.every((t) => t.ok) && agentsReady
}

let polling: ReturnType<typeof setInterval> | null = null

/** Progress from installs; re-checks the Mac when something finishes. */
export function subscribeSetup(): () => void {
  const off = window.forge.setup.onProgress((p) => {
    useSetup.setState((s) => ({ progress: { ...s.progress, [p.target]: p } }))
    if (p.state === 'done') {
      void useSetup.getState().checkTools()
      void useAgents.getState().detect()
    }
    // Apple's git installer runs outside Forge: check every few seconds until git shows up.
    if (p.target === 'git' && p.state === 'waiting' && !polling) {
      polling = setInterval(async () => {
        await useSetup.getState().checkTools()
        if (useSetup.getState().tools?.find((t) => t.id === 'git')?.ok) {
          clearInterval(polling!)
          polling = null
          useSetup.setState((s) => ({
            progress: {
              ...s.progress,
              git: { target: 'git', state: 'done', percent: 100, message: 'Installed.' }
            }
          }))
        }
      }, 4000)
    }
    // Sign-in happens in the browser; check again once it finishes.
    if ((p.target === 'claude-login' || p.target === 'codex-login') && p.state !== 'running')
      void useAgents.getState().detect()
  })
  return () => {
    off()
    if (polling) clearInterval(polling)
    polling = null
  }
}
