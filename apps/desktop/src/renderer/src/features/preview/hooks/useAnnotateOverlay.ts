import { useState } from 'react'
import type { Tool } from '../types'

/** Annotate's chosen tool, and its one colour: the design's brand green. */
export function useAnnotateOverlay(): { tool: Tool; setTool: (tool: Tool) => void; color: string } {
  const [tool, setTool] = useState<Tool>('pen')
  const [color] = useState(
    () => getComputedStyle(document.documentElement).getPropertyValue('--brand').trim() || '#1f8e78'
  )
  return { tool, setTool, color }
}
