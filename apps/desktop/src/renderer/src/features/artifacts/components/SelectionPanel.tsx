import type { ArtifactFrame, Artifacts } from '@shared/models'
import {
  SquaresFour as LayoutDashboard,
  Monitor,
  DeviceMobile as Smartphone,
  X
} from '@phosphor-icons/react'
import { Button } from '@renderer/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger
} from '@renderer/components/ui/dropdown-menu'
import { PANEL_NOTE } from '../lib/classes'
import { SIZE_LABEL } from '../lib/constants'
import { MoveToItems } from './MoveToItems'
import { PanelHeader } from './PanelHeader'

/** The details of several selected frames: the list, Build these, Move to. */
export function SelectionPanel({
  many,
  pages,
  page,
  toggleSel,
  openBuild,
  moveToPage,
  newPageFor,
  onClose
}: {
  many: ArtifactFrame[]
  pages: Artifacts['pages']
  page: string
  toggleSel: (id: string) => void
  openBuild: (ids: string[]) => Promise<void>
  moveToPage: (ids: string[], to: string) => Promise<void>
  newPageFor: () => Promise<string | null>
  onClose: () => void
}): React.JSX.Element {
  const ids = many.map((f) => f.id)
  return (
    <>
      <PanelHeader
        icon={<LayoutDashboard />}
        title={`${many.length} frames selected`}
        onClose={onClose}
      />
      <div className="flex flex-col gap-1">
        {many.map((f) => (
          <div
            key={f.id}
            className="flex items-center gap-2 rounded-[8px] bg-ink-3 px-2 py-1.5 text-[13px]"
          >
            {f.size === 'phone' ? (
              <Smartphone className="size-3 text-text-faint" />
            ) : (
              <Monitor className="size-3 text-text-faint" />
            )}
            <span className="min-w-0 flex-1 truncate">
              {f.name}
              <small className="ml-1.5 text-[12px] text-text-faint">{SIZE_LABEL[f.size]}</small>
            </span>
            <Button
              variant="ghost"
              size="icon-xs"
              className="size-5 text-text-faint"
              title="Leave out"
              onClick={() => toggleSel(f.id)}
            >
              <X className="size-[14px]" />
            </Button>
          </div>
        ))}
      </div>
      <Button size="sm" onClick={() => void openBuild(ids)}>
        Build these into my site
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm">
            Move to…
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-48">
          <MoveToItems
            pages={pages}
            page={page}
            onMove={(to) => moveToPage(ids, to)}
            onNew={newPageFor}
          />
        </DropdownMenuContent>
      </DropdownMenu>
      <p className={PANEL_NOTE}>
        Shift-click a frame to add it or leave it out. The AI builds them together, with their
        notes. To move them to another page: Move to, drag them onto a page in the page menu, or ⌘X
        here and ⌘V there.
      </p>
    </>
  )
}
