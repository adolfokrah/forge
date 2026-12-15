import type { ArtifactFrame, Artifacts } from '@shared/models'
import {
  CaretDown as ChevronDown,
  DotsThree as Ellipsis,
  SidebarSimple as PanelRight,
  Trash as Trash2
} from '@phosphor-icons/react'
import { Button } from '@renderer/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@renderer/components/ui/dropdown-menu'
import { Separator } from '@renderer/components/ui/separator'
import { cn } from '@renderer/lib/cn'
import { BAR_ACTION, BAR_DIVIDER, BAR_PRIMARY, FLOAT_BAR } from '../lib/classes'
import { MixPopover } from './MixPopover'
import { MoveToItems } from './MoveToItems'

/** The bar at the bottom of the board for several selected frames: mix, move, build, delete. */
export function SelectionBar({
  many,
  shift,
  pages,
  page,
  mixWhat,
  setMixWhat,
  mix,
  openBuild,
  moveToPage,
  newPageFor,
  removeFrames,
  onDetails
}: {
  many: ArtifactFrame[]
  shift: number
  pages: Artifacts['pages']
  page: string
  mixWhat: string
  setMixWhat: (text: string) => void
  mix: (list: ArtifactFrame[]) => void
  openBuild: (ids: string[]) => Promise<void>
  moveToPage: (ids: string[], to: string) => Promise<void>
  newPageFor: () => Promise<string | null>
  removeFrames: (list: ArtifactFrame[], label: string) => Promise<void>
  onDetails: () => void
}): React.JSX.Element {
  const ids = many.map((f) => f.id)
  return (
    <div
      data-testid="selection-bar"
      className={cn(FLOAT_BAR, 'bottom-[66px] left-1/2')}
      style={{ transform: `translateX(calc(-50% - ${shift / 2}px))` }}
      onMouseDown={(e) => e.stopPropagation()}
    >
      <span className="font-medium">{many.length} frames</span>
      <Separator orientation="vertical" className={BAR_DIVIDER} />
      <MixPopover mixWhat={mixWhat} setMixWhat={setMixWhat} onMix={() => mix(many)} />
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            className={BAR_ACTION}
            title="Move to page (or ⌘X, then ⌘V on the page)"
          >
            Move to <ChevronDown className="size-3 opacity-70" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent side="top" sideOffset={8} className="w-48" data-testid="move-to">
          <MoveToItems
            pages={pages}
            page={page}
            onMove={(to) => moveToPage(ids, to)}
            onNew={newPageFor}
          />
        </DropdownMenuContent>
      </DropdownMenu>
      <Separator orientation="vertical" className={BAR_DIVIDER} />
      <Button className={BAR_PRIMARY} onClick={() => void openBuild(ids)}>
        Build {many.length} frames
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" title="More actions" className={`${BAR_ACTION} px-1.5`}>
            <Ellipsis className="size-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent side="top" align="end" sideOffset={8} className="w-52">
          <DropdownMenuItem onSelect={onDetails}>
            <PanelRight /> Details
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            variant="destructive"
            onSelect={() => void removeFrames(many, `Deleted ${many.length} frames`)}
          >
            <Trash2 /> Delete these frames
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
