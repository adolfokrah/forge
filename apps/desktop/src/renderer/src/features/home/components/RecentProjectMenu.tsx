import { Ellipsis, Folder, Minus, Pencil, Trash2 } from 'lucide-react'
import type { Project } from '@shared/models'
import { Button } from '@renderer/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@renderer/components/ui/dropdown-menu'
import { ConfirmDialog } from '@renderer/features/projects/components/ConfirmDialog'
import { useProjectRowMenu } from '@renderer/features/sidebar/hooks/useProjectRowMenu'
import { MENU_ROW } from '../lib/classes'

/** A recent project's ⋯ on Home: rename, show in its folder, remove from Forge, move to the Trash. */
export function RecentProjectMenu({
  project,
  onRename
}: {
  project: Project
  onRename: () => void
}): React.JSX.Element {
  const { open, setOpen, canTrash, confirm, setConfirm, reveal } = useProjectRowMenu(project.id)
  return (
    <span onClick={(e) => e.stopPropagation()}>
      <DropdownMenu open={open} onOpenChange={setOpen}>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            title="Project actions"
            className="size-[26px] rounded-[6px] text-text-faint data-[state=open]:bg-ink-3 data-[state=open]:text-paper"
          >
            <Ellipsis className="size-[15px]" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent side="left" align="end" className="w-[230px] rounded-[11px] p-[5px]">
          <DropdownMenuItem className={MENU_ROW} onSelect={onRename}>
            <Pencil /> Rename…
          </DropdownMenuItem>
          <DropdownMenuItem className={MENU_ROW} onSelect={reveal}>
            <Folder /> Show in folder
          </DropdownMenuItem>
          <DropdownMenuSeparator className="m-1 bg-line" />
          <DropdownMenuItem className={MENU_ROW} onSelect={() => setConfirm('remove')}>
            <Minus /> Remove from Forge…
          </DropdownMenuItem>
          {canTrash && (
            <DropdownMenuItem className={MENU_ROW} onSelect={() => setConfirm('trash')}>
              <Trash2 />
              <span>
                Move to Trash…
                <small className="block text-[11px] text-text-faint">
                  You can get it back from the Trash.
                </small>
              </span>
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
      {confirm && (
        <ConfirmDialog project={project} kind={confirm} onClose={() => setConfirm(null)} />
      )}
    </span>
  )
}
