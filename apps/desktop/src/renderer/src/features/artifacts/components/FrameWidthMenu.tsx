import { CaretDown as ChevronDown } from '@phosphor-icons/react'
import type { ArtifactFrame } from '@shared/models'
import { Button } from '@renderer/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuShortcut,
  DropdownMenuTrigger
} from '@renderer/components/ui/dropdown-menu'
import { BAR_ACTION } from '../lib/classes'
import { FRAME_WIDTHS, widthLabel } from '../lib/frame-width'

/** "Desktop ⌄" in the selection bar: the frame's width, set to a desktop, tablet or phone one. */
export function FrameWidthMenu({
  f,
  onWidth
}: {
  f: ArtifactFrame
  onWidth: (w: number) => void
}): React.JSX.Element {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className={BAR_ACTION} title="The frame's width">
          {widthLabel(f)} <ChevronDown className="size-3 opacity-70" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent side="top" align="start" sideOffset={8} className="w-48">
        <DropdownMenuRadioGroup value={String(f.w)} onValueChange={(v) => onWidth(Number(v))}>
          {FRAME_WIDTHS.map((x) => (
            <DropdownMenuRadioItem key={x.w} value={String(x.w)} className="text-[13.5px]">
              {x.label}
              <DropdownMenuShortcut className="tracking-normal">{x.w}</DropdownMenuShortcut>
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
