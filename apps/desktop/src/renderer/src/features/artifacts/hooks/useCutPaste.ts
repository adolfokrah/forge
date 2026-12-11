import { useEffect, useState } from 'react'
import type { ArtifactFrame } from '@shared/models'
import { SYSTEM_PAGES } from '../lib/constants'
import { isStyleFrame } from '../lib/frames'
import type { View } from '../types'

/**
 * Cut and paste: ⌘X takes the selected frames, ⌘V on another page puts them there
 * (around the middle of the view), notes and all. The app's Edit menu turns ⌘X and ⌘V
 * into cut and paste events (the keys never arrive), so those are handled too.
 */
export function useCutPaste({
  active,
  selIds,
  frames,
  allFrames,
  page,
  view,
  board,
  moveToPage,
  setHint
}: {
  active: boolean
  selIds: string[]
  frames: ArtifactFrame[]
  allFrames: ArtifactFrame[]
  page: string
  view: View
  board: React.RefObject<HTMLDivElement | null>
  moveToPage: (ids: string[], to: string, at?: { x: number; y: number }) => Promise<void>
  setHint: (hint: string | null) => void
}): void {
  const [cut, setCut] = useState<string[]>([])
  useEffect(() => {
    if (!active) return
    const typing = (t: EventTarget | null): boolean =>
      !!(t as HTMLElement | null)?.closest?.('input, textarea, select, [contenteditable]')
    const doCut = (): boolean => {
      const ids = selIds.filter((id) => {
        const f = frames.find((x) => x.id === id)
        return f && !isStyleFrame(f) && !f.id.startsWith('cmp-')
      })
      if (!ids.length) return false
      setCut(ids)
      setHint(
        `Cut ${ids.length === 1 ? 'a frame' : `${ids.length} frames`}. Open another page and press ⌘V.`
      )
      setTimeout(() => setHint(null), 3500)
      return true
    }
    const doPaste = (): boolean => {
      if (!cut.length) return false
      if (SYSTEM_PAGES.includes(page)) {
        setHint('Frames can’t go on this page. Paste them on one of your pages.')
        setTimeout(() => setHint(null), 2500)
        return true
      }
      // The cut frames are on another page: look them up across the board.
      const ids = cut.filter((id) => allFrames.some((f) => f.id === id && f.page !== page))
      setCut([])
      const r = board.current?.getBoundingClientRect()
      const mid = r
        ? { x: (r.width / 2 - view.x) / view.z, y: (r.height / 2 - view.y) / view.z }
        : undefined
      if (ids.length) void moveToPage(ids, page, mid)
      return true
    }
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') return setCut([])
      if (!(e.metaKey || e.ctrlKey) || e.shiftKey || e.altKey || typing(e.target)) return
      const key = e.key.toLowerCase()
      if ((key === 'x' && doCut()) || (key === 'v' && doPaste())) e.preventDefault()
    }
    const onCut = (e: ClipboardEvent): void => {
      if (!typing(e.target) && doCut()) e.preventDefault()
    }
    const onPaste = (e: ClipboardEvent): void => {
      if (!typing(e.target) && doPaste()) e.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    document.addEventListener('cut', onCut)
    document.addEventListener('paste', onPaste)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.removeEventListener('cut', onCut)
      document.removeEventListener('paste', onPaste)
    }
  })
}
