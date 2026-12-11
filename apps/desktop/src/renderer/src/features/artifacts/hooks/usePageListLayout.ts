import { useState } from 'react'

/** The page list's width (drag its right edge) and whether it's shown, remembered on this computer. */
export function usePageListLayout(): {
  pagesW: number
  startPagesResize: (e: React.MouseEvent) => void
  pagesOpen: boolean
  togglePages: () => void
} {
  // The page list's width (drag its right edge; remembered on this computer).
  const [pagesW, setPagesW] = useState(() => {
    try {
      const v = Number(localStorage.getItem('forge.artifacts.pagesWidth'))
      return v >= 150 && v <= 360 ? v : 190
    } catch {
      return 190
    }
  })
  const startPagesResize = (e: React.MouseEvent): void => {
    e.preventDefault()
    const x0 = e.clientX,
      w0 = pagesW
    let last = w0
    const move = (m: MouseEvent): void => {
      last = Math.round(Math.min(360, Math.max(150, w0 + m.clientX - x0)))
      setPagesW(last)
    }
    const up = (): void => {
      window.removeEventListener('mousemove', move)
      window.removeEventListener('mouseup', up)
      try {
        localStorage.setItem('forge.artifacts.pagesWidth', String(last))
      } catch {
        // Not remembered this time.
      }
    }
    window.addEventListener('mousemove', move)
    window.addEventListener('mouseup', up)
  }
  const [pagesOpen, setPagesOpen] = useState(() => {
    try {
      return localStorage.getItem('forge.artifacts.pagesOpen') !== '0'
    } catch {
      return true
    }
  })
  const togglePages = (): void => {
    setPagesOpen((o) => {
      try {
        localStorage.setItem('forge.artifacts.pagesOpen', o ? '0' : '1')
      } catch {
        // Not remembered this time.
      }
      return !o
    })
  }
  return { pagesW, startPagesResize, pagesOpen, togglePages }
}
