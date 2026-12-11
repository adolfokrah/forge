import { useEffect, useRef, useState } from 'react'

/** The effort menu's open state; a click outside closes it. */
export function useEffortMenu(): {
  open: boolean
  setOpen: React.Dispatch<React.SetStateAction<boolean>>
  ref: React.RefObject<HTMLDivElement | null>
} {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent): void => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [open])
  return { open, setOpen, ref }
}
