import { useMemo, useState } from 'react'
import { useUi } from '@renderer/stores/ui'
import type { Command, Match } from '../types'
import { groupCommands } from '../lib/palette-search'
import { useRecentCommands } from './useRecentCommands'

/** Whether the palette is open, its query and matching commands, and running one. */
export function usePaletteList(commands: Command[]): {
  palette: boolean
  query: string
  changeQuery: (q: string) => void
  groups: { recentOnes: Match[]; rest: Match[]; flat: Match[] }
  setOpen: (open: boolean) => void
  run: (c: Command) => void
} {
  const { palette, setPalette } = useUi()
  const [query, setQuery] = useState('')
  const { recent, remember } = useRecentCommands()
  const groups = useMemo(() => groupCommands(commands, query, recent), [commands, query, recent])

  const close = (): void => {
    setPalette(false)
    setQuery('')
  }
  const run = (c: Command): void => {
    remember(c.id)
    close()
    c.run()
  }

  return {
    palette,
    query,
    changeQuery: setQuery,
    groups,
    setOpen: (open) => (open ? setPalette(true) : close()),
    run
  }
}
