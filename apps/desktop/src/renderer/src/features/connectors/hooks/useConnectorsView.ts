import { useMemo, useState } from 'react'
import type { ConnectorInfo } from '@shared/models'
import {
  showConnectorList,
  useConnectorListState,
  useConnectorToggle
} from '@renderer/queries/connectors'
import { useCurrentProject } from '@renderer/queries/projects'
import { categoriesOf, filterConnectors } from '../lib/connector-status'

/**
 * The Connectors page: search, the category filter, the added and the other connectors,
 * which one the detail panel shows (or none, once closed), and adding from a row.
 */
export function useConnectorsView(
  projectId: string,
  focus: string | null
): {
  list: ConnectorInfo[] | null
  error: string | null
  projectName: string
  query: string
  setQuery: (query: string) => void
  categories: string[]
  category: string | null
  setCategory: (category: string | null) => void
  added: ConnectorInfo[]
  more: ConnectorInfo[]
  open: (id: string) => void
  closeDetail: () => void
  load: (next?: ConnectorInfo[]) => void
  current: ConnectorInfo | undefined
  add: (id: string) => void
} {
  const { list, error } = useConnectorListState(projectId)
  const project = useCurrentProject()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<string | null>(null)
  const [picked, setPicked] = useState<string | null>(focus)
  const [closed, setClosed] = useState(false)

  // A change returns the new list; use it right away, then let every view look again.
  const load = (next?: ConnectorInfo[]): void => showConnectorList(projectId, next)

  const shown = useMemo(
    () => filterConnectors(list ?? [], query, category),
    [list, query, category]
  )
  const current = closed
    ? undefined
    : ((list ?? []).find((c) => c.id === picked) ?? shown.find((c) => c.added) ?? shown[0])

  const open = (id: string): void => {
    setPicked(id)
    setClosed(false)
  }
  const toggle = useConnectorToggle(projectId)
  const add = (id: string): void => {
    open(id)
    toggle.mutate({ id, add: true }, { onSuccess: (next) => load(next) })
  }
  return {
    list,
    error,
    projectName: project?.name ?? 'this project',
    query,
    setQuery,
    categories: categoriesOf(list ?? []),
    category,
    setCategory,
    added: shown.filter((c) => c.added),
    more: shown.filter((c) => !c.added),
    open,
    closeDetail: () => setClosed(true),
    load,
    current,
    add
  }
}
