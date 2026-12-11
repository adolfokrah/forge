import { useEffect, useRef, useState } from 'react'
import type { SyncAction } from '../types'

/** A sync pill's menu: open and closed, closed by a press outside it, and its actions. */
export function useSyncMenu(): {
  open: boolean
  setOpen: React.Dispatch<React.SetStateAction<boolean>>
  ref: React.RefObject<HTMLDivElement | null>
  pick: (a: SyncAction) => void
} {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const away = (e: MouseEvent): void => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false)
    }
    window.addEventListener('mousedown', away)
    return () => window.removeEventListener('mousedown', away)
  }, [open])
  const pick = (a: SyncAction): void => {
    setOpen(false)
    a.run()
  }
  return { open, setOpen, ref, pick }
}
