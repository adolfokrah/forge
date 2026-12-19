import { useState } from 'react'
import type { ArtifactSize } from '@shared/models'
import { FRAME_SIZE_KEY, NEW_SIZE } from '../lib/constants'
import type { Tool } from '../types'

/** The dock's tool, the size the frame tool drops and its outline, and Space or Z held. */
export function useTools(): {
  tool: Tool
  setTool: (t: Tool) => void
  frameSize: ArtifactSize
  chooseSize: (s: ArtifactSize) => void
  ghost: { x: number; y: number } | null
  setGhost: (g: { x: number; y: number } | null) => void
  space: boolean
  setSpace: (held: boolean) => void
  /** Z held: the zoom tool (click zooms in there, ⌥-click out), whatever the tool. */
  zoomHeld: boolean
  setZoomHeld: (held: boolean) => void
  /** ⌥ held: with Z, a click zooms out (the pointer shows it). */
  zoomOut: boolean
  setZoomOut: (held: boolean) => void
} {
  const [tool, setTool] = useState<Tool>('select')
  // The frame tool: which size it drops (remembered), and where its outline is (board pixels).
  const [frameSize, setFrameSize] = useState<ArtifactSize>(() => {
    try {
      const v = localStorage.getItem(FRAME_SIZE_KEY)
      return v && v in NEW_SIZE ? (v as ArtifactSize) : 'desktop'
    } catch {
      return 'desktop'
    }
  })
  const chooseSize = (s: ArtifactSize): void => {
    setFrameSize(s)
    try {
      localStorage.setItem(FRAME_SIZE_KEY, s)
    } catch {
      // Not remembered this time.
    }
    setTool('frame')
  }
  const [ghost, setGhost] = useState<{ x: number; y: number } | null>(null)
  // Space held: move around, whatever the tool.
  const [space, setSpace] = useState(false)
  const [zoomHeld, setZoomHeld] = useState(false)
  const [zoomOut, setZoomOut] = useState(false)
  return {
    tool,
    setTool,
    frameSize,
    chooseSize,
    ghost,
    setGhost,
    space,
    setSpace,
    zoomHeld,
    setZoomHeld,
    zoomOut,
    setZoomOut
  }
}
