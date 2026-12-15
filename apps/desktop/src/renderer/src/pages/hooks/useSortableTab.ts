import { useCallback, useRef } from 'react'
import { useDrag, useDrop } from 'react-dnd'

/** react-dnd's type for the pane's tabs. */
export const PANE_TAB = 'pane-tab'

/** What a tab needs to be dragged to a new place: its key, its place, and moving it. */
export interface TabSort {
  id: string
  index: number
  move: (moved: string, target: string) => void
}

/**
 * One tab of the pane's row as a react-dnd sortable: dragged by itself, and while another
 * tab passes over its middle the two swap places, so the row reorders as you drag.
 */
export function useSortableTab(sort: TabSort | undefined): {
  ref: (node: HTMLDivElement | null) => void
  dragging: boolean
} {
  const node = useRef<HTMLDivElement | null>(null)
  const [{ dragging }, drag] = useDrag(
    () => ({
      type: PANE_TAB,
      item: { id: sort?.id ?? '', index: sort?.index ?? 0 },
      canDrag: !!sort,
      collect: (m) => ({ dragging: m.isDragging() })
    }),
    [sort?.id, sort?.index]
  )
  const [, drop] = useDrop<{ id: string; index: number }>(
    () => ({
      accept: PANE_TAB,
      hover: (item, monitor) => {
        if (!sort || !node.current || item.id === sort.id) return
        // Swap only once the pointer is past the tab's middle, so it doesn't flicker.
        const box = node.current.getBoundingClientRect()
        const x = (monitor.getClientOffset()?.x ?? 0) - box.left
        const middle = box.width / 2
        if (item.index < sort.index && x < middle) return
        if (item.index > sort.index && x > middle) return
        sort.move(item.id, sort.id)
        item.index = sort.index
      }
    }),
    [sort?.id, sort?.index, sort?.move]
  )
  // The tab's element is both what's dragged and what others are dragged over.
  const ref = useCallback(
    (el: HTMLDivElement | null) => {
      node.current = el
      drag(drop(el))
    },
    [drag, drop]
  )
  return { ref, dragging }
}
