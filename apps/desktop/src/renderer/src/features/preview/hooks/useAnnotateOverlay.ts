import { useState } from 'react'
import { COLORS } from '../lib/annotate-paint'
import type { Tool } from '../types'

/** The drawing overlay's chosen tool and color. */
export function useAnnotateOverlay(): {
  tool: Tool
  setTool: (tool: Tool) => void
  color: string
  setColor: (color: string) => void
} {
  const [tool, setTool] = useState<Tool>('arrow')
  const [color, setColor] = useState(COLORS[0])
  return { tool, setTool, color, setColor }
}
