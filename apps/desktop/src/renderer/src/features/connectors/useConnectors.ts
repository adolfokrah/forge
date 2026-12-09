import type { ConnectorInfo } from '@shared/models'
import { useConnectorList } from '@renderer/queries/connectors'

/** The project's connectors, refreshed whenever one is added, removed or set up. */
export function useConnectors(projectId: string): ConnectorInfo[] | null {
  return useConnectorList(projectId)
}

/** Splits an AI reply around [connect:<id>] lines. Exported for tests. */
export function splitConnectorMarkers(text: string): ({ text: string } | { connector: string })[] {
  const out: ({ text: string } | { connector: string })[] = []
  let buf: string[] = []
  for (const line of text.split('\n')) {
    const m = line.trim().match(/^\[connect:([a-z][a-z0-9-]{0,40})\]$/)
    if (m) {
      if (buf.join('\n').trim()) out.push({ text: buf.join('\n') })
      buf = []
      out.push({ connector: m[1] })
    } else buf.push(line)
  }
  if (buf.join('\n').trim()) out.push({ text: buf.join('\n') })
  return out
}
