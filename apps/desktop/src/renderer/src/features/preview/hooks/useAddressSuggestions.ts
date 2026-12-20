import { useMemo, useState } from 'react'
import { useBrowserHistory } from '@renderer/stores/browser-history'
import { suggestPages, type HistoryEntry } from '../lib/address-history'

/**
 * The drop-down under a tab's address field: the pages visited before that match what is
 * being typed. Arrow keys move through it (row 0 is what was typed), Escape closes it,
 * and it stays shut until the person edits the address.
 */
export function useAddressSuggestions(
  typed: string,
  editing: boolean
): {
  open: boolean
  pages: HistoryEntry[]
  active: number
  focusProps: { onFocus: () => void; onBlur: () => void }
  move: (step: 1 | -1) => void
  close: () => void
} {
  const entries = useBrowserHistory((s) => s.entries)
  const [focused, setFocused] = useState(false)
  // Escape closes it until the next edit; the text it closed on tells which edit that was.
  const [closedOn, setClosedOn] = useState<string | null>(null)
  const [active, setActive] = useState({ for: typed, row: 0 })
  const pages = useMemo(
    () => (editing ? suggestPages(entries, typed) : []),
    [entries, typed, editing]
  )
  const row = active.for === typed ? active.row : 0
  return {
    open: focused && editing && pages.length > 0 && closedOn !== typed,
    pages,
    active: row,
    focusProps: { onFocus: () => setFocused(true), onBlur: () => setFocused(false) },
    move: (step) =>
      setActive({ for: typed, row: (row + step + pages.length + 1) % (pages.length + 1) }),
    close: () => setClosedOn(typed)
  }
}
