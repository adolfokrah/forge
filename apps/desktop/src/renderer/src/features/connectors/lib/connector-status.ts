import type { ConnectorInfo } from '@shared/models'

/** Added, but a key or sign-in is still missing before the AI can build with it. */
export function needsSetup(c: ConnectorInfo): boolean {
  return (
    c.added &&
    ((((!!c.account && !c.account.optional) || c.oauth) && !c.accountConnected) ||
      c.secretsMissing.length > 0)
  )
}

/** A connector's status line: Connected, Finish setup, or not added yet. */
export function statusOf(c: ConnectorInfo): { label: string; tone: 'ok' | 'warn' | 'off' } {
  if (!c.added) return { label: 'Not added', tone: 'off' }
  return needsSetup(c)
    ? { label: 'Finish setup', tone: 'warn' }
    : { label: 'Connected', tone: 'ok' }
}

/** The catalog's categories, in the order they first appear. */
export function categoriesOf(list: ConnectorInfo[]): string[] {
  return [...new Set(list.map((c) => c.category))]
}

/** The connectors that match the search and the chosen category (null = all). */
export function filterConnectors(
  list: ConnectorInfo[],
  query: string,
  category: string | null
): ConnectorInfo[] {
  const q = query.trim().toLowerCase()
  return list.filter(
    (c) =>
      (!category || c.category === category) &&
      (!q || `${c.name} ${c.tagline} ${c.category} ${c.publisher}`.toLowerCase().includes(q))
  )
}
