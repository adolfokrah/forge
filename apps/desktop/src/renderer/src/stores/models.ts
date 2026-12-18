import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { ModelOption } from '@shared/models'

// Only the person's pick lives here; the list of models is a query (queries/models.ts).
interface ModelsState {
  /** The user's pick, remembered across launches. */
  selectedId: string | null
  select: (id: string) => void
}

/** The model the person picked, remembered across launches. */
export const useModels = create<ModelsState>()(
  persist(
    (set) => ({
      selectedId: null,
      select: (selectedId) => set({ selectedId })
    }),
    { name: 'forge.model', partialize: (s) => ({ selectedId: s.selectedId }) }
  )
)

/**
 * The model to use: the user's pick if still available, else the first usable one from an
 * AI that isn't a fallback, else the first usable one.
 */
export function currentModel(
  options: ModelOption[] | null,
  selectedId: string | null
): ModelOption | null {
  const usable = (options ?? []).filter((m) => m.available)
  return (
    usable.find((m) => m.id === selectedId) ?? usable.find((m) => !m.fallback) ?? usable[0] ?? null
  )
}
