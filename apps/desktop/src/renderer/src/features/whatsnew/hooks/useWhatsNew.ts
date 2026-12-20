import { useCallback, useEffect, useState } from 'react'
import { moveStep } from '@renderer/features/tour/lib/steps'
import { useUi } from '@renderer/stores/ui'
import { latestRelease, type Release, type Slide } from '../lib/releases'
import { rememberSeen } from '../lib/seen'

/** The "What's new" dialog: whether it's open, which slide shows, moving between slides, closing. */
export function useWhatsNew(): {
  open: boolean
  release: Release | undefined
  slides: Slide[]
  slide: Slide | undefined
  index: number
  isFirst: boolean
  isLast: boolean
  next: () => void
  back: () => void
  goTo: (index: number) => void
  finish: () => void
} {
  const open = useUi((s) => s.whatsNewOpen)
  const setOpen = useUi((s) => s.setWhatsNewOpen)
  const setPending = useUi((s) => s.setWhatsNewPending)
  const [index, setIndex] = useState(0)
  const release = latestRelease()
  const slides = release?.slides ?? []

  const finish = useCallback((): void => {
    if (release) rememberSeen(release.version)
    setOpen(false)
    setPending(null)
    setIndex(0)
  }, [release, setOpen, setPending])
  const next = useCallback(
    (): void => setIndex((i) => moveStep(i, 1, slides.length)),
    [slides.length]
  )
  const back = useCallback(
    (): void => setIndex((i) => moveStep(i, -1, slides.length)),
    [slides.length]
  )

  // Arrow keys move between slides, like the welcome tour (Escape closes the dialog).
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'ArrowRight') next()
      if (e.key === 'ArrowLeft') back()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, next, back])

  return {
    open,
    release,
    slides,
    slide: slides[index],
    index,
    isFirst: index === 0,
    isLast: index === slides.length - 1,
    next,
    back,
    goTo: setIndex,
    finish
  }
}
