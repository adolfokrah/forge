import { useEffect, useRef, useState } from 'react'
import { chooseFigma } from '@renderer/queries/attachments'
import { openFigma } from '../drafts-store'

/** The "+" menu: open or not, the website link field, the hidden file input (also ⌘U), and choosing a .fig file. */
export function useAttachMenu(scope: string): {
  open: boolean
  setOpen: (open: boolean) => void
  linkOpen: boolean
  showLink: () => void
  fileInput: React.RefObject<HTMLInputElement | null>
  pickFiles: () => void
  chooseFigmaFile: () => Promise<void>
} {
  const [open, setOpenState] = useState(false)
  const [linkOpen, setLinkOpen] = useState(false)
  const fileInput = useRef<HTMLInputElement>(null)

  const pickFiles = (): void => {
    setOpenState(false)
    fileInput.current?.click()
  }

  // ⌘U (Ctrl+U) attaches files from anywhere in the window, like the menu's Files.
  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      if ((e.metaKey || e.ctrlKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'u') {
        e.preventDefault()
        fileInput.current?.click()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const chooseFigmaFile = async (): Promise<void> => {
    setOpenState(false)
    const res = await chooseFigma()
    if (res.success && res.data) openFigma(scope, res.data)
  }

  return {
    open,
    // The link field folds away each time the menu closes.
    setOpen: (next) => {
      setOpenState(next)
      if (!next) setLinkOpen(false)
    },
    linkOpen,
    showLink: () => setLinkOpen(true),
    fileInput,
    pickFiles,
    chooseFigmaFile
  }
}
