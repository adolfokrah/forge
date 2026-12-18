import { create } from 'zustand'

/** The terminal showing in each project's Terminal tab (not kept: terminals end with Forge). */
export const useTerminalsStore = create<{
  active: Record<string, string>
  setActive: (projectId: string, id: string) => void
}>()((set) => ({
  active: {},
  setActive: (projectId, id) => set((s) => ({ active: { ...s.active, [projectId]: id } }))
}))
