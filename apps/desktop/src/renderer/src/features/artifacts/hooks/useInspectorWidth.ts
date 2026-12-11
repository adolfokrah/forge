import { useState } from 'react'

/** The side panel's width: drag its left edge (remembered on this computer). */
export function useInspectorWidth({ setDragging }: { setDragging: (on: boolean) => void }): {
  panelW: number
  setPanel: (w: number) => void
  startPanelResize: (e: React.MouseEvent) => void
} {
  const [panelW, setPanelW] = useState(() => {
    try {
      const v = Number(localStorage.getItem('forge.artifacts.panelWidth'))
      return v >= 220 && v <= 560 ? v : 280
    } catch {
      return 280
    }
  })
  const setPanel = (w: number): void => {
    const v = Math.round(Math.min(560, Math.max(220, w)))
    setPanelW(v)
    try {
      localStorage.setItem('forge.artifacts.panelWidth', String(v))
    } catch {
      // Not remembered this time.
    }
  }
  const startPanelResize = (e: React.MouseEvent): void => {
    e.preventDefault()
    const x0 = e.clientX,
      w0 = panelW
    const move = (m: MouseEvent): void => setPanel(w0 + (x0 - m.clientX))
    const up = (): void => {
      window.removeEventListener('mousemove', move)
      window.removeEventListener('mouseup', up)
      setDragging(false)
    }
    setDragging(true)
    window.addEventListener('mousemove', move)
    window.addEventListener('mouseup', up)
  }
  return { panelW, setPanel, startPanelResize }
}
