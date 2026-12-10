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
 * Where the next message goes, per project: the site, or the Artifacts board (the AI only
 * sketches frames there). Follows the open tab; the composer can switch it too.
 */
export const useChatTarget = create<{
  target: Record<string, 'site' | 'artifacts'>
  setTarget: (projectId: string, t: 'site' | 'artifacts') => void
}>()((set) => ({
  target: {},
  setTarget: (projectId, t) => set((s) => ({ target: { ...s.target, [projectId]: t } }))
}))
