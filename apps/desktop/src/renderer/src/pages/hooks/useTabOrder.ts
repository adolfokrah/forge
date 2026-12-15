import { useState } from 'react'
import { arrange, moveTab } from '../lib/tab-order'

/** What a tab needs to be dragged to a new place in the row. */
export interface TabDrag {
  draggable: true
  dragging: boolean
  over: boolean
  onDragStart: (e: React.DragEvent) => void
  onDragOver: (e: React.DragEvent) => void
  onDragLeave: () => void
  onDrop: (e: React.DragEvent) => void
  onDragEnd: () => void
}

/** The pane's tabs in the person's order, and dragging one to a new place. */
export function useTabOrder(keys: string[]): {
  ordered: string[]
  dragOf: (key: string) => TabDrag
} {
  const [order, setOrder] = useState<string[]>([])
  const [dragged, setDragged] = useState<string | null>(null)
  const [over, setOver] = useState<string | null>(null)
  const ordered = arrange(order, keys)

  const dragOf = (key: string): TabDrag => ({
    draggable: true,
    dragging: dragged === key,
    over: over === key && dragged !== key,
    onDragStart: (e) => {
      e.dataTransfer.effectAllowed = 'move'
      e.dataTransfer.setData('application/x-forge-tab', key)
      setDragged(key)
    },
    onDragOver: (e) => {
      if (!dragged) return
      e.preventDefault()
      e.dataTransfer.dropEffect = 'move'
      if (over !== key) setOver(key)
    },
    onDragLeave: () => setOver((o) => (o === key ? null : o)),
    onDrop: (e) => {
      e.preventDefault()
      if (dragged) setOrder(moveTab(ordered, dragged, key))
      setDragged(null)
      setOver(null)
    },
    onDragEnd: () => {
      setDragged(null)
      setOver(null)
    }
  })

  return { ordered, dragOf }
}
