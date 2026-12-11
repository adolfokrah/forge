import { useRef, useState } from 'react'
import { defaultWidth, widthsKey, type Column } from '../lib/columns'

const MIN = 60
const MAX = 800

function loadWidths(table: string): Record<string, number> {
  try {
    return JSON.parse(localStorage.getItem(widthsKey(table)) ?? '{}') as Record<string, number>
  } catch {
    return {}
  }
}

/** A table's column widths: resized by dragging, reset by double-click, remembered per table. */
export function useColumnWidths(table: string): {
  widthOf: (c: Column) => number
  startResize: (e: React.PointerEvent, c: Column) => void
  reset: (c: Column) => void
} {
  const [widths, setWidths] = useState<Record<string, number>>(() => loadWidths(table))
  const drag = useRef<{ name: string; startX: number; startW: number } | null>(null)
  const widthOf = (c: Column): number => widths[c.name] ?? defaultWidth(c)

  const startResize = (e: React.PointerEvent, c: Column): void => {
    e.preventDefault()
    e.stopPropagation()
    drag.current = { name: c.name, startX: e.clientX, startW: widthOf(c) }
    const move = (ev: PointerEvent): void => {
      const d = drag.current
      if (!d) return
      const w = Math.min(MAX, Math.max(MIN, d.startW + ev.clientX - d.startX))
      setWidths((all) => ({ ...all, [d.name]: w }))
    }
    const up = (): void => {
      drag.current = null
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      document.body.classList.remove('db-resizing')
      setWidths((all) => {
        try {
          localStorage.setItem(widthsKey(table), JSON.stringify(all))
        } catch {
          // Remembering widths is a convenience only.
        }
        return all
      })
    }
    document.body.classList.add('db-resizing')
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
  }

  // Double-clicking a column edge puts it back to its starting width.
  const reset = (c: Column): void =>
    setWidths((all) => {
      const next = { ...all }
      delete next[c.name]
      try {
        localStorage.setItem(widthsKey(table), JSON.stringify(next))
      } catch {
        // Remembering widths is a convenience only.
      }
      return next
    })

  return { widthOf, startResize, reset }
}
