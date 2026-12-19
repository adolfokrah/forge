import { useEffect, useRef, useState } from 'react'

/**
 * Open/close state for a small dropdown menu: closes on a click outside `ref` (the button)
 * and `menuRef` (the menu, which may be drawn elsewhere on the page), on Escape (moving
 * focus back to the button), and when focus leaves both.
 */
export function useMenu<T extends HTMLElement>(): {
  open: boolean
  toggle: () => void
  close: () => void
  ref: React.RefObject<T | null>
  menuRef: React.RefObject<HTMLDivElement | null>
  buttonRef: React.RefObject<HTMLButtonElement | null>
} {
  const [open, setOpen] = useState(false)
  const ref = useRef<T>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const inside = (t: EventTarget | null): boolean =>
      !!ref.current?.contains(t as Node) || !!menuRef.current?.contains(t as Node)
    const onPointer = (e: PointerEvent): void => {
      if (!inside(e.target)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent): void => {
      if (e.key !== 'Escape') return
      setOpen(false)
      buttonRef.current?.focus()
    }
    const onFocus = (e: FocusEvent): void => {
      if (!inside(e.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    document.addEventListener('focusin', onFocus)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('focusin', onFocus)
    }
  }, [open])

  return {
    open,
    toggle: () => setOpen((o) => !o),
    close: () => setOpen(false),
    ref,
    menuRef,
    buttonRef
  }
}
