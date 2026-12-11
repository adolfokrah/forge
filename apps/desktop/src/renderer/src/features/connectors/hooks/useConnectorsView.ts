import { useMemo, useState } from 'react'
import type { ConnectorInfo } from '@shared/models'
import {
  showConnectorList,
  useConnectorListState,
  useConnectorToggle
} from '@renderer/queries/connectors'

/** The Connectors tab's list: search, which connector is open, and adding from a row. */
export function useConnectorsView(
  projectId: string,
  focus: string | null
): {
  list: ConnectorInfo[] | null
  error: string | null
  query: string
  setQuery: (query: string) => void
  setPicked: (id: string | null) => void
  load: (next?: ConnectorInfo[]) => void
  shown: ConnectorInfo[]
  current: ConnectorInfo | undefined
  add: (id: string) => void
} {
  const { list, error } = useConnectorListState(projectId)
  const [query, setQuery] = useState('')
  const [picked, setPicked] = useState<string | null>(focus)

  // A change returns the new list; use it right away, then let every view look again.
  const load = (next?: ConnectorInfo[]): void => showConnectorList(projectId, next)

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase()
    return (list ?? []).filter((c) =>
      q ? `${c.name} ${c.tagline} ${c.category} ${c.publisher}`.toLowerCase().includes(q) : true
    )
  }, [list, query])
  const current =
    (list ?? []).find((c) => c.id === picked) ?? shown.find((c) => c.added) ?? shown[0]

  const toggle = useConnectorToggle(projectId)
  const add = (id: string): void => {
    setPicked(id)
    toggle.mutate({ id, add: true }, { onSuccess: (next) => load(next) })
  }
  return { list, error, query, setQuery, setPicked, load, shown, current, add }
}
