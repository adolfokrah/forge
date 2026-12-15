import type { Project } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@renderer/components/ui/dropdown-menu'
import { Button } from '@renderer/components/ui/button'
import { ConfirmDialog } from './ConfirmDialog'
import { FILE_MANAGER } from '@renderer/lib/osWords'
import { useProjectRowMenu } from '../hooks/useProjectRowMenu'

/** A project card's ⋯ on the Projects page: rename, show in Finder, remove from Forge, move to the Trash. */
export function ProjectCardMenu({
  project,
  onRename
}: {
  project: Project
  onRename: () => void
}): React.JSX.Element {
  const { open, setOpen, canTrash, confirm, setConfirm, reveal } = useProjectRowMenu(project.id)
  return (
    <>
      <DropdownMenu open={open} onOpenChange={setOpen}>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon-sm"
            title="Project actions"
            aria-label="Project actions"
            className="text-text-faint hover:text-paper"
            onClick={(e) => e.stopPropagation()}
          >
            <Icon name="ellipsis" className="size-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent side="bottom" align="end" className="w-56">
          <DropdownMenuItem onSelect={onRename}>
            <Icon name="edit" /> Rename…
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={reveal}>
            <Icon name="folder-opened" /> Show in {FILE_MANAGER}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={() => setConfirm('remove')}>
            <Icon name="close" /> Remove from Forge…
          </DropdownMenuItem>
          {canTrash && (
            <DropdownMenuItem onSelect={() => setConfirm('trash')}>
              <Icon name="trash" /> Move to Trash…
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
      {confirm && (
        <ConfirmDialog project={project} kind={confirm} onClose={() => setConfirm(null)} />
      )}
    </>
  )
}
