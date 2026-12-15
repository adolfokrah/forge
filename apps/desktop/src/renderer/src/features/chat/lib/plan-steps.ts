/**
 * A plan's steps when it is one plain list ("1. Add…", "- Make…"), so the card can number
 * them like the design; null for any other plan (headings, prose, nested lists), which
 * shows as formatted text instead.
 */
export function planSteps(plan: string): string[] | null {
  const lines = plan
    .split('\n')
    .map((l) => l.trimEnd())
    .filter((l) => l.trim())
  if (lines.length < 2) return null
  const items = lines.map((l) => l.match(/^(?:\d+[.)]|[-*•])\s+(.+)$/)?.[1])
  if (items.some((i) => !i)) return null
  return items.map((i) => (i as string).replace(/\*\*(.+?)\*\*/g, '$1').replace(/`([^`]+)`/g, '$1'))
}
