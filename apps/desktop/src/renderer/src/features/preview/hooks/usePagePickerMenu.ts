import { useState } from 'react'
import { goToPreviewPage } from '@renderer/queries/preview'

/** The page switcher (the address field's menu): open or closed, the typed path, and going to a page. */
export function usePagePickerMenu(
  projectId: string,
  pages: string[]
): {
  open: boolean
  setOpen: (open: boolean) => void
  typed: string
  setTyped: (typed: string) => void
  go: (p: string) => void
} {
  const [open, setOpen] = useState(false)
  const [typed, setTyped] = useState('')

  const go = (p: string): void => {
    const target = p.startsWith('/') ? p : `/${p}`
    setOpen(false)
    setTyped('')
    goToPreviewPage(projectId, target, pages)
  }

  return { open, setOpen, typed, setTyped: (t) => setTyped(t.replace(/\s/g, '')), go }
}
