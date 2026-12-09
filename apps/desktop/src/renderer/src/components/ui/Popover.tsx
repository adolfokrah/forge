import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

/**
 * A card that opens under a button (like VS Code's quick panels), drawn over the
 * window so the tab bar can't clip it. Closes on Escape or a click outside,
 * unless `busy` (e.g. while publishing).
 */
export function Popover({
  anchor,
  onClose,
  busy = false,
  width = 380,
  label,
  children
}: {
  /** The button it hangs from. */
  anchor: HTMLElement | null
  onClose: () => void
  busy?: boolean
  width?: number
  label: string
  children: React.ReactNode
}): React.JSX.Element | null {
  const ref = useRef<HTMLDivElement>(null)
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null)

  useLayoutEffect(() => {
    if (!anchor) return
    const place = (): void => {
      const r = anchor.getBoundingClientRect()
      // Right edge lines up with the button, kept inside the window.
      const left = Math.min(Math.max(8, r.right - width), window.innerWidth - width - 8)
      setPos({ top: r.bottom + 6, left })
    }
    place()
    window.addEventListener('resize', place)
    return () => window.removeEventListener('resize', place)
  }, [anchor, width])

  useEffect(() => {
    const down = (e: MouseEvent): void => {
      const t = e.target as Node
      if (busy || ref.current?.contains(t) || anchor?.contains(t)) return
      // Clicks inside other popups (menus, nested dialogs) don't close it.
      if ((t as Element).closest?.('.menu, .modal-overlay')) return
      onClose()
    }
    const key = (e: KeyboardEvent): void => {
      if (e.key === 'Escape' && !busy) onClose()
    }
    document.addEventListener('mousedown', down)
    document.addEventListener('keydown', key)
    return () => {
      document.removeEventListener('mousedown', down)
      document.removeEventListener('keydown', key)
    }
  }, [anchor, busy, onClose])

  if (!pos) return null
  return createPortal(
    <div
      ref={ref}
      className="modal popover"
      role="dialog"
      aria-label={label}
      style={{ position: 'fixed', top: pos.top, left: pos.left, width }}
    >
      {children}
    </div>,
    document.body
  )
}
