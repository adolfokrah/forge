import { useState } from 'react'

/** Whether files are being dragged over the drop area. */
export function useDragging(): { dragging: boolean; setDragging: (on: boolean) => void } {
  const [dragging, setDragging] = useState(false)
  return { dragging, setDragging }
}
