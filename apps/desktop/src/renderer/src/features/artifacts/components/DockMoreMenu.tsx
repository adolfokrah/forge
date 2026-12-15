import type { ArtifactSize } from '@shared/models'
import {
  Check,
  Ellipsis,
  Image,
  LayoutGrid,
  Monitor,
  PanelTop,
  Rows3,
  Smartphone,
  Tablet
} from 'lucide-react'
import { Button } from '@renderer/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger
} from '@renderer/components/ui/dropdown-menu'
import { cn } from '@renderer/lib/cn'
import { DOCK_BUTTON } from '../lib/classes'
import { NEW_FRAME_SIZES } from '../lib/constants'
import type { Tool } from '../types'

/** The dock's ⋯: a new frame (by size), the Images and Components panels, and Tidy up. */
export function DockMoreMenu({
  tool,
  frameSize,
  onFrameSize,
  imagesOpen,
  onImages,
  componentsOpen,
  onComponents,
  onTidy
}: {
  tool: Tool
  frameSize: ArtifactSize
  onFrameSize: (s: ArtifactSize) => void
  imagesOpen: boolean
  onImages: () => void
  componentsOpen: boolean
  onComponents: () => void
  /** Tidy up this page (not on Components, whose sheets keep their grid). */
  onTidy?: () => void
}): React.JSX.Element {
  const on = tool === 'frame' || imagesOpen || componentsOpen
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          title="More tools: new frame, images, components, tidy up"
          data-state={on ? 'on' : 'off'}
          className={cn(DOCK_BUTTON)}
        >
          <Ellipsis />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent side="top" align="center" sideOffset={10} className="w-60">
        <DropdownMenuLabel className="px-[9px] text-[11px] font-medium text-text-faint">
          New frame
        </DropdownMenuLabel>
        {NEW_FRAME_SIZES.map(([s, label, hint]) => {
          const SizeIcon = {
            desktop: Monitor,
            tablet: Tablet,
            phone: Smartphone,
            section: PanelTop
          }[s]
          return (
            <DropdownMenuItem
              key={s}
              title={`New frame: ${label}. Then click on the board to place it.`}
              onSelect={() => onFrameSize(s)}
            >
              <SizeIcon />
              {label}
              <DropdownMenuShortcut className="flex items-center gap-1.5 tracking-normal">
                {hint}
                {tool === 'frame' && frameSize === s && <Check className="size-3 text-paper!" />}
              </DropdownMenuShortcut>
            </DropdownMenuItem>
          )
        })}
        <DropdownMenuSeparator />
        <DropdownMenuCheckboxItem
          checked={imagesOpen}
          title="Images: drag your site's images onto frames"
          onSelect={onImages}
        >
          <Image /> Images
        </DropdownMenuCheckboxItem>
        <DropdownMenuCheckboxItem
          checked={componentsOpen}
          title="Components: drag them onto frames"
          onSelect={onComponents}
        >
          <LayoutGrid /> Components
        </DropdownMenuCheckboxItem>
        {onTidy && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              title="Tidy up this page: a row per group, even gaps"
              onSelect={onTidy}
            >
              <Rows3 /> Tidy up this page
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
