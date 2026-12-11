import type { Command, Highlight, Match } from '../types'

/** Letters of the query, matched in order; returns where they are in the label, or null. */
export function highlight(label: string, query: string): Highlight | null {
  if (!query) return { kind: 'plain' }
  const lower = label.toLowerCase()
  const q = query.toLowerCase()
  const at = lower.indexOf(q)
  if (at >= 0) return { kind: 'run', at, length: q.length }
  // Fuzzy: every query letter appears in order.
  let i = 0
  const indices: number[] = []
  for (let j = 0; j < label.length; j++) {
    if (i < q.length && lower[j] === q[i]) {
      indices.push(j)
      i++
    }
  }
  return i === q.length ? { kind: 'letters', indices } : null
}

/** The palette's list: up to three recently used commands (with no query), then the rest. */
export function groupCommands(
  commands: Command[],
  query: string,
  recent: string[]
): { recentOnes: Match[]; rest: Match[]; flat: Match[] } {
  const q = query.trim().toLowerCase()
  // Whole-word and substring matches come before loose letter-by-letter ones.
  const rank = (label: string): number => {
    const l = label.toLowerCase()
    if (!q) return 0
    if (q.split(/\s+/).every((w) => l.includes(w))) return l.includes(q) ? 0 : 1
    return 2
  }
  const matched = commands
    .map((c) => ({ c, highlight: highlight(c.label, query.trim()), rank: rank(c.label) }))
    .filter((x) => x.highlight !== null || x.rank < 2)
    .map((x): Match => ({ ...x, highlight: x.highlight ?? { kind: 'plain' } }))
    .sort((a, b) => a.rank - b.rank)
  const recentOnes = query
    ? []
    : recent
        .map((id) => matched.find((x) => x.c.id === id))
        .filter((x): x is NonNullable<typeof x> => !!x)
        .slice(0, 3)
  const rest = matched.filter((x) => !recentOnes.includes(x))
  return { recentOnes, rest, flat: [...recentOnes, ...rest] }
}
