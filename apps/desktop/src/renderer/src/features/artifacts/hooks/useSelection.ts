import { useCallback, useState } from 'react'

/**
 * Selected frames. One: clicks go inside it (pick an element, retype text). Several
 * (Shift-click, or a box dragged on the board): they move, build and delete together.
 */
export function useSelection(): {
  selIds: string[]
  setSelIds: React.Dispatch<React.SetStateAction<string[]>>
  sel: string | null
  setSel: (id: string | null) => void
  toggleSel: (id: string) => void
} {
  const [selIds, setSelIds] = useState<string[]>([])
  const sel = selIds.length === 1 ? selIds[0] : null
  const setSel = useCallback((id: string | null) => setSelIds(id ? [id] : []), [])
  const toggleSel = (id: string): void =>
    setSelIds((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]))
  return { selIds, setSelIds, sel, setSel, toggleSel }
}
