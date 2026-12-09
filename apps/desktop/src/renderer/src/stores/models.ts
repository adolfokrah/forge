import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { ModelOption } from '@shared/models'

interface ModelsState {
  options: ModelOption[] | null
  loading: boolean
  /** The user's pick, remembered across launches. */
  selectedId: string | null
  load: () => Promise<void>
  select: (id: string) => void
}

export const useModels = create<ModelsState>()(
  persist(
    (set) => ({
      options: null,
      loading: false,
      selectedId: null,
      load: async () => {
        set({ loading: true })
        const res = await window.forge.models.list()
        set({ options: res.success ? res.data : [], loading: false })
      },
      select: (selectedId) => set({ selectedId })
    }),
    { name: 'forge.model', partialize: (s) => ({ selectedId: s.selectedId }) }
  )
)

/** The model to use: the user's pick if still available, else the first usable one. */
export function currentModel(
  options: ModelOption[] | null,
  selectedId: string | null
): ModelOption | null {
  const usable = (options ?? []).filter((m) => m.available)
  return usable.find((m) => m.id === selectedId) ?? usable[0] ?? null
}
