import { useEffect } from 'react'

/**
 * Keyboard use of an open menu (role="menu" with role="menuitem" inside): focus moves to its
 * first item when it opens (`ready`), and the arrow keys, Home and End move between items.
 */
export function useMenuKeys(menu: React.RefObject<HTMLElement | null>, ready: boolean): void {
  useEffect(() => {
    const el = menu.current
    if (!ready || !el) return
    const items = (): HTMLElement[] => [...el.querySelectorAll<HTMLElement>('[role="menuitem"]')]
    items()[0]?.focus({ preventScroll: true })
    const onKey = (e: KeyboardEvent): void => {
      const all = items()
      const at = all.indexOf(document.activeElement as HTMLElement)
      const next =
        e.key === 'ArrowDown' ? (at + 1) % all.length
        : e.key === 'ArrowUp' ? (at - 1 + all.length) % all.length
        : e.key === 'Home' ? 0
        : e.key === 'End' ? all.length - 1
        : -1
      if (next < 0) return
      e.preventDefault()
      all[next]?.focus()
    }
    el.addEventListener('keydown', onKey)
    return () => el.removeEventListener('keydown', onKey)
  }, [menu, ready])
}
