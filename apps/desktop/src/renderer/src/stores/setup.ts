import { create } from 'zustand'
import type { AgentId, Installable, SetupProgress, ToolStatus } from '@shared/models'
import { isLoginTarget, loginTarget } from '@renderer/lib/agent-login'
import { queryClient } from '@renderer/lib/query'
import { detectAgents } from '@renderer/queries/agents'
import { recheckTools } from '@renderer/queries/setup'
import { usageKey } from '@renderer/queries/usage'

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

export const TOURED = 'forge.toured'

/** The welcome tour shows once, the first time Setup finishes. */
export function wasToured(): boolean {
  try {
    return localStorage.getItem(TOURED) === '1'
  } catch {
    return false
  }
}

// Install progress pushed by main. Which tools are present is a query (queries/setup.ts).
interface SetupState {
  progress: Partial<Record<Target, SetupProgress>>
  install: (target: Installable) => Promise<void>
  /** The AI's own account sign-in (Claude, ChatGPT, DeepSeek or Gemini), in the browser. */
  signIn: (agent: AgentId) => Promise<void>
  /** Signs the AI's own account out; resolves to an error message, or null. */
  signOut: (agent: AgentId) => Promise<string | null>
  /**
   * The program's own login in the computer's terminal, for when the browser can't call
   * it back. Resolves to the command to copy when no terminal could be opened, else null.
   */
  signInInTerminal: (agent: AgentId) => Promise<string | null>
  /** Connects a model provider (OpenCode's own sign-in, in a terminal); resolves to the command to run by hand, or null. */
  connectProvider: (agent: AgentId, provider: string) => Promise<string | null>
  /** Adds (or with null, removes) an API key; resolves to an error message, or null. */
  setApiKey: (agent: AgentId, key: string | null) => Promise<string | null>
}

/** Install progress and the sign-in actions used by Setup and Settings. */
export const useSetup = create<SetupState>((set) => ({
  progress: {},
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
    // An immediate failure (no CLI, bad IPC payload) sends no progress event, so
    // keep it in the same place both the account row and Settings read from.
    const target = loginTarget(agent)
    const failed = (message: string): void =>
      set((s) => ({
        progress: {
          ...s.progress,
          [target]: { target, state: 'failed', percent: null, message }
        }
      }))
    try {
      const res = await window.forge.setup.signIn(agent)
      if (!res.success) failed(res.error.message)
    } catch (e) {
      failed((e as Error).message)
    }
  },
  signOut: async (agent) => {
    const res = await window.forge.setup.signOut(agent)
    detectAgents()
    // A browser sign-in still waiting is cancelled by main. Drop its “Signing in…”
    // state too, or the row and card keep it after the account has signed out.
    const target = loginTarget(agent)
    set((s) => {
      if (!s.progress[target]) return {}
      const progress = { ...s.progress }
      delete progress[target]
      return { progress }
    })
    return res.success ? null : res.error.message
  },
  signInInTerminal: async (agent) => {
    const res = await window.forge.setup.signInInTerminal(agent)
    if (!res.success) return null
    return res.data.opened ? null : res.data.command
  },
  connectProvider: async (agent, provider) => {
    const res = await window.forge.setup.connectProvider(agent, provider)
    if (!res.success) return null
    return res.data.opened ? null : res.data.command
  },
  setApiKey: async (agent, key) => {
    const res = await window.forge.setup.setApiKey(agent, key)
    detectAgents()
    return res.success ? null : res.error.message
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
      void recheckTools()
      detectAgents()
      if (isLoginTarget(p.target)) void queryClient.invalidateQueries({ queryKey: usageKey })
    }
    // Apple's git installer runs outside Forge: check every few seconds until git shows up.
    if (p.target === 'git' && p.state === 'waiting' && !polling) {
      polling = setInterval(async () => {
        const tools = await recheckTools().catch(() => [])
        if (tools.find((t) => t.id === 'git')?.ok) {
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
    // Sign-in happens in the browser; check again when it starts or fails. Every AI
    // reports its own target, so each one's row and card see the result.
    if (isLoginTarget(p.target) && p.state !== 'running' && p.state !== 'done') detectAgents()
  })
  return () => {
    off()
    if (polling) clearInterval(polling)
    polling = null
  }
}
