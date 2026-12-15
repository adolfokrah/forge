import { useRef, useState } from 'react'
import { addFiles } from '../drafts-store'
import { carriesFiles, draggedKinds, type DraggedKind } from '../lib/dragged'

/**
 * Dropping files anywhere on an area (the chat column) adds them to a message box's
 * drafts. While files are dragged over it, `dragging` shows the drop overlay.
 */
export function useFileDrop(scope: string): {
  dragging: boolean
  kinds: DraggedKind[]
  handlers: {
    onDragEnter: React.DragEventHandler
    onDragOver: React.DragEventHandler
    onDragLeave: React.DragEventHandler
    onDrop: React.DragEventHandler
  }
} {
  // Entering a child fires enter on it before leave on the parent, so count the depth.
  const depth = useRef(0)
  const [kinds, setKinds] = useState<DraggedKind[] | null>(null)
  const end = (): void => {
    depth.current = 0
    setKinds(null)
  }
  return {
    dragging: kinds !== null,
    kinds: kinds ?? [],
    handlers: {
      onDragEnter: (e) => {
        if (!carriesFiles(e.dataTransfer.types)) return
        e.preventDefault()
        depth.current++
        setKinds(draggedKinds(Array.from(e.dataTransfer.items)))
      },
      onDragOver: (e) => {
        if (carriesFiles(e.dataTransfer.types)) e.preventDefault()
      },
      onDragLeave: (e) => {
        if (!carriesFiles(e.dataTransfer.types)) return
        depth.current = Math.max(0, depth.current - 1)
        if (depth.current === 0) setKinds(null)
      },
      onDrop: (e) => {
        end()
        if (!e.dataTransfer.files.length) return
        e.preventDefault()
        void addFiles(scope, e.dataTransfer.files)
      }
    }
  }
}
