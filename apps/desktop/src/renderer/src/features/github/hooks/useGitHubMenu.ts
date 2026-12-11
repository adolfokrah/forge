import {
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type RefObject,
  type SetStateAction
} from 'react'
import type { GitHubMenuKind } from '../types'

/** The GitHub bar's options menu: which one is open, where it sits, and closing on a click outside. */
export function useGitHubMenu(): {
  menu: GitHubMenuKind | null
  setMenu: Dispatch<SetStateAction<GitHubMenuKind | null>>
  ref: RefObject<HTMLDivElement | null>
  menuRef: RefObject<HTMLDivElement | null>
  anchor: { top: number; right: number } | null
} {
  /** 'menu' = settings; 'choose' = first upload asks where changes go. */
  const [menu, setMenu] = useState<null | 'menu' | 'choose'>(null)
  const ref = useRef<HTMLDivElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  // The tab bar clips overflow, so the menu is drawn over the window, under the button.
  const [anchor, setAnchor] = useState<{ top: number; right: number } | null>(null)
  useEffect(() => {
    if (!menu || !ref.current) return
    const r = ref.current.getBoundingClientRect()
    setAnchor({ top: r.bottom + 4, right: Math.max(8, window.innerWidth - r.right) })
  }, [menu])

  useEffect(() => {
    if (!menu) return
    const close = (e: MouseEvent): void => {
      const t = e.target as Node
      if (!ref.current?.contains(t) && !menuRef.current?.contains(t)) setMenu(null)
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [menu])

  return { menu, setMenu, ref, menuRef, anchor }
}
