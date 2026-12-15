import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { MotionExport } from '@shared/models'

/** The video open in Motion, per project (its folder name). Remembered across launches. */
export const useMotionSelection = create<{
  selected: Record<string, string | null>
  select: (projectId: string, id: string | null) => void
}>()(
  persist(
    (set) => ({
      selected: {},
      select: (projectId, id) => set((s) => ({ selected: { ...s.selected, [projectId]: id } }))
    }),
    { name: 'forge.motion' }
  )
)

/** Each project's latest export (running, done or failed), for the Export button and notice. */
export const useMotionExports = create<{
  exports: Record<string, MotionExport | null>
  setExport: (projectId: string, state: MotionExport | null) => void
}>()((set) => ({
  exports: {},
  setExport: (projectId, state) => set((s) => ({ exports: { ...s.exports, [projectId]: state } }))
}))
