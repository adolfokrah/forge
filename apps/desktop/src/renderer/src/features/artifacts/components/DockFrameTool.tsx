import type { ArtifactSize } from '@shared/models'
import {
  Check,
  Hash,
  CaretDown as ChevronDown,
  Monitor,
  Rows as PanelTop,
  DeviceMobile as Smartphone,
  DeviceTablet as Tablet
} from '@phosphor-icons/react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuShortcut,
  DropdownMenuTrigger
} from '@renderer/components/ui/dropdown-menu'
import { Toggle } from '@renderer/components/ui/toggle'
import { cn } from '@renderer/lib/cn'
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
            className={cn(DOCK_BUTTON, 'w-auto gap-0.5 px-1.5')}
          >
            <Hash weight={tool === 'frame' ? 'fill' : 'regular'} />
            <ChevronDown className="size-3! text-text-faint" />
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
