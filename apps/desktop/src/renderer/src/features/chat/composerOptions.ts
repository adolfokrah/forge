import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Effort } from '@shared/models'
import type { ChatTarget } from '@shared/ipc-types'

/** How the next message runs: effort and "plan first". Remembered across launches. */
export const useComposerOptions = create<{
  effort: Effort
  planFirst: boolean
  setEffort: (e: Effort) => void
  setPlanFirst: (on: boolean) => void
}>()(
  persist(
    (set) => ({
      effort: 'medium',
      planFirst: false,
      setEffort: (effort) => set({ effort }),
      setPlanFirst: (planFirst) => set({ planFirst })
    }),
    { name: 'forge.composer' }
  )
)

/**
 * Which part of the project the person is looking at (the site, Artifacts or Motion), per
 * project. Sent with each message as a hint only: the AI decides from what they ask whether
 * to sketch frames in Artifacts, make a video or change the site.
 */
export const useChatTarget = create<{
  target: Record<string, ChatTarget>
  setTarget: (projectId: string, t: ChatTarget) => void
}>()((set) => ({
  target: {},
  setTarget: (projectId, t) => set((s) => ({ target: { ...s.target, [projectId]: t } }))
}))
