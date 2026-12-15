import type { ArtifactSize } from '@shared/models'
import { Check, Monitor, PanelTop, Smartphone, Tablet } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuShortcut,
  DropdownMenuTrigger
} from '@renderer/components/ui/dropdown-menu'
import { Toggle } from '@renderer/components/ui/toggle'
import { DOCK_BUTTON } from '../lib/classes'
import { NEW_FRAME_SIZES, SIZE_LABEL } from '../lib/constants'
import type { Tool } from '../types'
import { useDock } from '../hooks/useDock'
import { DockTip } from './DockTip'

/** Each frame size's icon in the menu. */
const SIZE_ICON = { desktop: Monitor, tablet: Tablet, phone: Smartphone, section: PanelTop }

/** The dock's frame tool: picks it, with its sizes in a menu; then a click on the board places the frame. */
export function DockFrameTool({
  tool,
  setTool,
  frameSize,
  onFrameSize
}: {
  tool: Tool
  setTool: (t: Tool) => void
  frameSize: ArtifactSize
  onFrameSize: (s: ArtifactSize) => void
}): React.JSX.Element {
  const { menu, setMenu } = useDock()
  return (
    <DropdownMenu open={menu} onOpenChange={setMenu}>
      <DockTip label={`New frame: ${SIZE_LABEL[frameSize]}`} keys="F">
        <DropdownMenuTrigger asChild>
          <Toggle
            aria-label={`New frame: ${SIZE_LABEL[frameSize]} (F). Then click on the board to place it.`}
            pressed={tool === 'frame'}
            onPressedChange={() => tool !== 'frame' && setTool('frame')}
            className={DOCK_BUTTON}
          >
            <svg
              viewBox="0 0 18 18"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
            >
              <path d="M6 2v14M12 2v14M2 6h14M2 12h14" />
            </svg>
          </Toggle>
        </DropdownMenuTrigger>
      </DockTip>
      <DropdownMenuContent side="top" align="start" sideOffset={10} className="w-56">
        {NEW_FRAME_SIZES.map(([s, label, hint]) => {
          const SizeIcon = SIZE_ICON[s]
          return (
            <DropdownMenuItem
              key={s}
              onSelect={() => {
                setMenu(false)
                onFrameSize(s)
              }}
            >
              <SizeIcon />
              {label}
              <DropdownMenuShortcut className="flex items-center gap-1.5 tracking-normal">
                {hint}
                {s === frameSize && <Check className="size-3 text-paper!" />}
              </DropdownMenuShortcut>
            </DropdownMenuItem>
          )
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
