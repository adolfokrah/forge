import { useMemo, useState } from 'react'
import { useUi } from '@renderer/stores/ui'
import type { Command, Match } from '../types'
import { groupCommands } from '../lib/palette-search'
import { useRecentCommands } from './useRecentCommands'

/** Whether the palette is open, its query and matching commands, the selected row, and running one. */
export function usePaletteList(commands: Command[]): {
  palette: boolean
  query: string
  changeQuery: (q: string) => void
  groups: { recentOnes: Match[]; rest: Match[]; flat: Match[] }
  at: number
  setActive: (i: number) => void
  close: () => void
  run: (c: Command) => void
  onInputKey: (e: React.KeyboardEvent) => void
} {
  const { palette, setPalette } = useUi()
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const { recent, remember } = useRecentCommands()
  const groups = useMemo(() => groupCommands(commands, query, recent), [commands, query, recent])

  const close = (): void => {
    setPalette(false)
    setQuery('')
    setActive(0)
  }
  const run = (c: Command): void => {
    remember(c.id)
    close()
    c.run()
  }
  const at = Math.min(active, Math.max(0, groups.flat.length - 1))

  const changeQuery = (q: string): void => {
    setQuery(q)
    setActive(0)
  }
  const onInputKey = (e: React.KeyboardEvent): void => {
    if (e.key === 'Escape') return close()
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      const n = groups.flat.length || 1
      setActive((a) => (Math.min(a, n - 1) + (e.key === 'ArrowDown' ? 1 : n - 1)) % n)
    }
    if (e.key === 'Enter' && groups.flat[at]) {
      e.preventDefault()
      run(groups.flat[at].c)
    }
  }

  return { palette, query, changeQuery, groups, at, setActive, close, run, onInputKey }
}
