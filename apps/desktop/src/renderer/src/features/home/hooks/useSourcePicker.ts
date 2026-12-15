import { useEffect, useRef, useState } from 'react'
import { useUi } from '@renderer/stores/ui'

/**
 * The "where your project files are kept" menu: open or not, and picking closes it first.
 * It opens by itself when a new project is started elsewhere (New chat with no project,
 * the Projects page's New project).
 */
export function useSourcePicker(): {
  open: boolean
  setOpen: (open: boolean) => void
  choose: (pick: () => void) => () => void
} {
  const [open, setOpen] = useState(false)
  const request = useUi((s) => s.sourceRequest)
  const seen = useRef(request)
  useEffect(() => {
    if (request === seen.current) return
    seen.current = request
    const t = setTimeout(() => setOpen(true), 0)
    return () => clearTimeout(t)
  }, [request])
  return {
    open,
    setOpen,
    choose: (pick) => () => {
      setOpen(false)
      pick()
    }
  }
}
