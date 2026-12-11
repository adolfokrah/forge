import { useState } from 'react'

/** A page and where a pop-up for it opened. */
type PageSpot = { id: string; x: number; y: number }

/** The page list's own state: the icon picker, the right-click menu, route editing and dragging. */
export function usePageList(): {
  picking: PageSpot | null
  setPicking: (p: PageSpot | null) => void
  menu: PageSpot | null
  setMenu: (m: PageSpot | null) => void
  routing: string | null
  setRouting: (id: string | null) => void
  dragId: string | null
  setDragId: (id: string | null) => void
} {
  const [picking, setPicking] = useState<{ id: string; x: number; y: number } | null>(null)
  const [menu, setMenu] = useState<{ id: string; x: number; y: number } | null>(null)
  const [routing, setRouting] = useState<string | null>(null)
  const [dragId, setDragId] = useState<string | null>(null)
  return { picking, setPicking, menu, setMenu, routing, setRouting, dragId, setDragId }
}
