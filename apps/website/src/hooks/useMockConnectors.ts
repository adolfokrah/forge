import { useState } from 'react'
import { MOCK_CONNECTORS, type MockConnector } from '../content/app-mock-pages'

export type ConnectorState = 'ready' | 'setup'

/** The hero's Connectors page: search, a category, and what's added to Strada (Add, Finish). */
export function useMockConnectors() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<string | null>(null)
  const [states, setStates] = useState<Record<string, ConnectorState>>(() =>
    Object.fromEntries(MOCK_CONNECTORS.filter((c) => c.start).map((c) => [c.id, c.start!]))
  )

  const q = query.trim().toLowerCase()
  const shown = MOCK_CONNECTORS.filter(
    (c) => (!category || c.category === category) && (!q || `${c.name} ${c.tagline} ${c.category}`.toLowerCase().includes(q))
  )
  const added = shown.filter((c) => states[c.id])
  const more = shown.filter((c) => !states[c.id])

  const set = (c: MockConnector, state: ConnectorState) => setStates((s) => ({ ...s, [c.id]: state }))

  return {
    query,
    setQuery,
    category,
    setCategory,
    added,
    more,
    stateOf: (c: MockConnector) => states[c.id],
    add: (c: MockConnector) => set(c, 'ready'),
    finish: (c: MockConnector) => set(c, 'ready')
  }
}
