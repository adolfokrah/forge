import { useMemo, useState } from 'react'
import type { FigmaScreen } from '@shared/models'
import { countKinds, defaultKind, filterScreens, togglePick } from '../lib/figma-screens'

type Kind = FigmaScreen['kind']

/** The Figma picker's search, tabs and picked screens. */
export function useScreenPicker(file: { screens: FigmaScreen[] } | null): {
  query: string
  setQuery: (q: string) => void
  tab: Kind
  setKind: (k: Kind) => void
  counts: Record<Kind, number>
  shown: FigmaScreen[]
  ids: string[]
  picked: string[]
  toggle: (id: string) => void
} {
  const [query, setQuery] = useState('')
  const [picked, setPicked] = useState<string[]>([])
  const [kind, setKind] = useState<Kind | null>(null)
  const counts = useMemo(() => countKinds(file?.screens ?? []), [file])
  // Open on the kind most likely to be what gets built: website pages, then phone screens.
  const tab = kind ?? defaultKind(counts)
  const shown = useMemo(() => filterScreens(file?.screens ?? [], query, tab), [file, query, tab])
  const ids = useMemo(() => shown.slice(0, 60).map((s) => s.id), [shown])
  const toggle = (id: string): void => setPicked((p) => togglePick(p, id))
  return { query, setQuery, tab, setKind, counts, shown, ids, picked, toggle }
}
