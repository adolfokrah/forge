import { Toggle } from '@renderer/components/ui/toggle'
import { DOCK_BUTTON } from '../lib/classes'
import type { Tool } from '../types'
import { DockTip } from './DockTip'

/** One of the dock's tools (select, hand, draw, note): on while it's the tool in use. */
export function DockToolButton({
  tool,
  value,
  label,
  keys,
  setTool,
  children
}: {
  tool: Tool
  value: Tool
  label: string
  keys: string
  setTool: (t: Tool) => void
  children: React.ReactNode
}): React.JSX.Element {
  return (
    <DockTip label={label} keys={keys}>
      <Toggle
        aria-label={`${label} (${keys})`}
        pressed={tool === value}
        onPressedChange={() => setTool(value)}
        className={DOCK_BUTTON}
      >
        {children}
      </Toggle>
    </DockTip>
  )
}
