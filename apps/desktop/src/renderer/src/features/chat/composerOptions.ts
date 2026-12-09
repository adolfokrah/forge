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
