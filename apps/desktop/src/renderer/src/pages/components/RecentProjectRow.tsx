import type { Project } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { timeAgo } from '@renderer/lib/format'
import { ProjectMenu, RenameInput } from '@renderer/features/projects/ProjectMenu'

/** One recent project on Home: click to open, rename in place, or use its menu. */
export function RecentProjectRow({
  project,
  renaming,
  onOpen,
  onRename,
  onRenamed
}: {
  project: Project
  renaming: boolean
  onOpen: () => void
  onRename: () => void
  onRenamed: () => void
}): React.JSX.Element {
  return (
    <div className="recent-row" onClick={() => !renaming && onOpen()}>
      <Icon name="folder" className="fi-folder" />
      <div style={{ minWidth: 0 }}>
        {renaming ? <RenameInput project={project} onDone={onRenamed} /> : project.name}
      </div>
      <span className="when">{timeAgo(project.updatedAt)}</span>
      <ProjectMenu project={project} className="row-menu" onRename={onRename} />
    </div>
  )
}
