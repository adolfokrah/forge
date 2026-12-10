import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Effort } from '@shared/models'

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
 * Which part of the project the person is looking at (Artifacts or the site), per project.
 * Sent with each message as a hint only: the AI decides from what they ask whether to
 * sketch frames in Artifacts or change the site.
 */
export const useChatTarget = create<{
  target: Record<string, 'site' | 'artifacts'>
  setTarget: (projectId: string, t: 'site' | 'artifacts') => void
}>()((set) => ({
  target: {},
  setTarget: (projectId, t) => set((s) => ({ target: { ...s.target, [projectId]: t } }))
}))
