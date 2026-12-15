import type { Project } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { IconButton } from '@renderer/components/ui/WorkbenchButton'
import { useProjectMenu } from './hooks/useProjectMenu'
import { ProjectMenuList } from './components/ProjectMenuList'
import { ConfirmDialog } from './components/ConfirmDialog'

// The title bar and Home import these from here.
export { ConfirmDialog } from './components/ConfirmDialog'
export { RenameInput } from './components/RenameInput'

/**
 * Rename, show in Finder, remove from Forge or move to the Trash. Used on Home's
 * recent projects and on the project name in the title bar.
 */
export function ProjectMenu({
  project,
  onRename,
  className
}: {
  project: Project
  /** Starts inline renaming where the name is shown. */
  onRename: () => void
  className?: string
}): React.JSX.Element {
  const { open, anchor, confirm, setConfirm, canTrash, ref, menuRef, toggle, pick, reveal } =
    useProjectMenu(project.id)

  return (
    <div className={className} ref={ref} onClick={(e) => e.stopPropagation()}>
      <IconButton title="Project actions" aria-expanded={open} onClick={toggle}>
        <Icon name="ellipsis" />
      </IconButton>
      {open && anchor && (
        <ProjectMenuList
          menuRef={menuRef}
          anchor={anchor}
          canTrash={canTrash}
          onRename={pick(onRename)}
          onReveal={pick(reveal)}
          onRemove={pick(() => setConfirm('remove'))}
          onTrash={pick(() => setConfirm('trash'))}
        />
      )}
      {confirm && (
        <ConfirmDialog project={project} kind={confirm} onClose={() => setConfirm(null)} />
      )}
    </div>
  )
}
