import { useEffect, useRef, useState } from 'react'
import { goToPreviewPage } from '@renderer/queries/preview'

/** The page switcher's menu: open or closed, the typed path, and going to a page. */
export function usePagePickerMenu(
  projectId: string,
  pages: string[]
): {
  open: boolean
  setOpen: React.Dispatch<React.SetStateAction<boolean>>
  typed: string
  setTyped: (typed: string) => void
  ref: React.RefObject<HTMLDivElement | null>
  go: (p: string) => void
} {
  const [open, setOpen] = useState(false)
  const [typed, setTyped] = useState('')
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent | KeyboardEvent): void => {
      if (
        e instanceof KeyboardEvent ? e.key === 'Escape' : !ref.current?.contains(e.target as Node)
      )
        setOpen(false)
    }
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('keydown', close)
    }
  }, [open])

  const go = (p: string): void => {
    const target = p.startsWith('/') ? p : `/${p}`
    setOpen(false)
    setTyped('')
    goToPreviewPage(projectId, target, pages)
  }

  return { open, setOpen, typed, setTyped, ref, go }
}
