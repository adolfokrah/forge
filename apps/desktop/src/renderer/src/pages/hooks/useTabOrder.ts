import { useState } from 'react'
import { arrange, moveTab } from '../lib/tab-order'

/** The pane's tabs in the person's order, and moving one onto another's place. */
export function useTabOrder(keys: string[]): {
  ordered: string[]
  move: (moved: string, target: string) => void
} {
  const [order, setOrder] = useState<string[]>([])
  const ordered = arrange(order, keys)
  return {
    ordered,
    move: (moved, target) => setOrder((o) => moveTab(arrange(o, keys), moved, target))
  }
}
