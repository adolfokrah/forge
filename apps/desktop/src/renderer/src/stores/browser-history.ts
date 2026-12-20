import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { withVisit, type HistoryEntry } from '@renderer/features/preview/lib/address-history'

/**
 * The sites visited in the preview's browser tabs, remembered across launches: the address
 * field offers them while typing.
 */
export const useBrowserHistory = create<{
  entries: HistoryEntry[]
  record: (url: string, title: string) => void
  clear: () => void
}>()(
  persist(
    (set) => ({
      entries: [],
      record: (url, title) =>
        set((s) => ({ entries: withVisit(s.entries, url, title, Date.now()) })),
      clear: () => set({ entries: [] })
    }),
    { name: 'forge.browser-history', partialize: (s) => ({ entries: s.entries }) }
  )
)
