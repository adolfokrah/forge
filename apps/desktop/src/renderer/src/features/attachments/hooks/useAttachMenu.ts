import { useEffect, useRef, useState } from 'react'
import { chooseFigma } from '@renderer/queries/attachments'
import { openFigma } from '../drafts-store'
import type { AttachMenu } from '../types'

/** The "+" menu: which part is open, the hidden file input, and choosing a .fig file. */
export function useAttachMenu(scope: string): {
  open: AttachMenu
  setOpen: (open: AttachMenu) => void
  ref: React.RefObject<HTMLDivElement | null>
  fileInput: React.RefObject<HTMLInputElement | null>
  pickFiles: () => void
  chooseFigmaFile: () => Promise<void>
} {
  const [open, setOpen] = useState<AttachMenu>(null)
  const fileInput = useRef<HTMLInputElement>(null)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent | KeyboardEvent): void => {
      if (
        e instanceof KeyboardEvent ? e.key === 'Escape' : !ref.current?.contains(e.target as Node)
      )
        setOpen(null)
    }
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('keydown', close)
    }
  }, [open])

  const pickFiles = (): void => {
    setOpen(null)
    fileInput.current?.click()
  }

  const chooseFigmaFile = async (): Promise<void> => {
    setOpen(null)
    const res = await chooseFigma()
    if (res.success && res.data) openFigma(scope, res.data)
  }

  return { open, setOpen, ref, fileInput, pickFiles, chooseFigmaFile }
}
