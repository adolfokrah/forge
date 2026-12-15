import type { ArtifactFrame, Artifacts } from '@shared/models'
import {
  Copy,
  DotsThree as Ellipsis,
  FolderOpen as FolderInput,
  ClockCounterClockwise as History,
  SidebarSimple as PanelRight,
  Trash as Trash2
} from '@phosphor-icons/react'
import { Button } from '@renderer/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger
} from '@renderer/components/ui/dropdown-menu'
import { BAR_ACTION } from '../lib/classes'
import { frameKind } from '../lib/frame-look'
import { MoveToItems } from './MoveToItems'

/** The selection bar's ⋯ for one frame: move to a page, duplicate, versions, details, delete. */
export function FrameMoreMenu({
  selected,
  pages,
  page,
  hasVersions,
  moveToPage,
  newPageFor,
  duplicate,
  remove,
  onVersions,
  onDetails
}: {
  selected: ArtifactFrame
  pages: Artifacts['pages']
  page: string
  hasVersions: boolean
  moveToPage: (ids: string[], to: string) => Promise<void>
  newPageFor: () => Promise<string | null>
  duplicate: (f: ArtifactFrame) => Promise<void>
  remove: (f: ArtifactFrame) => Promise<void>
  onVersions: () => void
  onDetails: () => void
}): React.JSX.Element {
  const kind = frameKind(selected)
  const sketch = kind === 'page' || kind === 'phone'
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" title="More actions" className={`${BAR_ACTION} px-1.5`}>
          <Ellipsis className="size-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent side="top" align="end" sideOffset={8} className="w-52">
        {sketch && (
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>
              <FolderInput /> Move to
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent className="w-48" data-testid="move-to">
              <MoveToItems
                pages={pages}
                page={page}
                onMove={(to) => moveToPage([selected.id], to)}
                onNew={newPageFor}
              />
            </DropdownMenuSubContent>
          </DropdownMenuSub>
        )}
        {kind !== 'style' && (
          <DropdownMenuItem onSelect={() => void duplicate(selected)}>
            <Copy /> Duplicate
          </DropdownMenuItem>
        )}
        {hasVersions && (
          <DropdownMenuItem onSelect={onVersions}>
            <History /> Versions
          </DropdownMenuItem>
        )}
        <DropdownMenuItem onSelect={onDetails}>
          <PanelRight /> Details
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onSelect={() => void remove(selected)}>
          <Trash2 /> Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
