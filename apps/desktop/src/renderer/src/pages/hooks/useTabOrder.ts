import { useState } from 'react'
import { arrange, moveTab } from '../lib/tab-order'

/**
 * The pane's tabs in the person's order, and moving one onto another's place. The order is
 * remembered as tabs appear, so a new tab always joins at the end of the row.
 */
export function useTabOrder(
  keys: string[],
  /** A tab that leads the row when it first appears (Design). */
  first?: string
): {
  ordered: string[]
  move: (moved: string, target: string) => void
} {
  const [order, setOrder] = useState<string[]>([])
  const ordered = arrange(order, keys, first)
  // Keep what's shown now as the order, so tabs that come later go after it.
  if (ordered.join('\n') !== order.join('\n')) setOrder(ordered)
  return {
    ordered,
    move: (moved, target) => setOrder((o) => moveTab(arrange(o, keys, first), moved, target))
  }
}
