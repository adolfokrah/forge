import { useState } from 'react'
import type { ArtifactComponent } from '@shared/models'

/** The Components panel's search: what's typed and the components that match it. */
export function useComponentsPanel(components: ArtifactComponent[]): {
  q: string
  setQ: (q: string) => void
  shown: ArtifactComponent[]
} {
  const [q, setQ] = useState('')
  const shown = components.filter(
    (c) => !q.trim() || `${c.title} ${c.name}`.toLowerCase().includes(q.trim().toLowerCase())
  )
  return { q, setQ, shown }
}
