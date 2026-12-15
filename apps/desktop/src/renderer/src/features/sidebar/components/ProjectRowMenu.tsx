import type { Project } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@renderer/components/ui/dropdown-menu'
import { SidebarMenuAction } from '@renderer/components/ui/sidebar'
import { ConfirmDialog } from '@renderer/features/projects/components/ConfirmDialog'
import { FILE_MANAGER } from '@renderer/lib/osWords'
import { useProjectRowMenu } from '../hooks/useProjectRowMenu'

/** A project's ⋯ in the sidebar: rename, show in Finder, remove from Forge, move to the Trash. */
export function ProjectRowMenu({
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
          <SidebarMenuAction showOnHover title="Project actions" className="text-text-faint">
            <Icon name="ellipsis" />
          </SidebarMenuAction>
        </DropdownMenuTrigger>
        <DropdownMenuContent side="right" align="start" className="w-56">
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
