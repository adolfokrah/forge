import type { Project } from '@shared/models'
import { Badge } from '@renderer/components/ui/badge'
import { ProjectTile } from '@renderer/features/sidebar/components/ProjectTile'
import { ProjectCardMenu } from '@renderer/features/projects/components/ProjectCardMenu'
import { RenameInput } from '@renderer/features/projects/components/RenameInput'
import { shortPath } from '@renderer/features/projects/lib/project-list'
import { cn } from '@renderer/lib/cn'
import type { ProjectStatus } from '../lib/project-status'

/** One line of Home's recent projects: icon, name and folder, last active, its chip and ⋯. */
export function RecentRow({
  project,
  status,
  renaming,
  onOpen,
  onRename,
  onRenamed
}: {
  project: Project
  status: ProjectStatus
  renaming: boolean
  onOpen: () => void
  onRename: () => void
  onRenamed: () => void
}): React.JSX.Element {
  const when = new Date(project.updatedAt).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric'
  })
  return (
    <div
      role="button"
      tabIndex={0}
      data-testid="project-card"
      onClick={() => !renaming && onOpen()}
      onKeyDown={(e) => e.key === 'Enter' && !renaming && onOpen()}
      className="grid cursor-pointer grid-cols-[minmax(0,1fr)_56px_minmax(96px,190px)_28px] items-center gap-3 border-t border-line px-[14px] py-[9px] first:border-t-0 hover:bg-ink-3/40"
    >
      <div className="flex min-w-0 items-center gap-[11px]">
        <span className="grid size-[34px] shrink-0 place-items-center rounded-[9px] border border-line bg-ink">
          <ProjectTile id={project.id} className="size-[18px]" />
        </span>
        <div className="min-w-0">
          {renaming ? (
            <div onClick={(e) => e.stopPropagation()}>
              <RenameInput project={project} onDone={onRenamed} />
            </div>
          ) : (
            <b className="block truncate text-[13.5px] font-medium text-paper">{project.name}</b>
          )}
          <small className="block truncate font-mono text-[11.5px] text-text-faint">
            {shortPath(project.path)}
          </small>
        </div>
      </div>
      <span className="text-[12.5px] text-text-faint">{when}</span>
      <span className="min-w-0">
        <Badge
          className={cn(
            'h-[22px] max-w-full px-[9px] text-[11.5px] font-normal',
            status.live
              ? 'bg-[#dff3e4] text-[#1a6b35] dark:bg-[#1f3a28] dark:text-[#7ee89a]'
              : 'bg-ink-3 text-text-muted'
          )}
        >
          {status.live && <span className="size-[6px] shrink-0 rounded-full bg-[#3fb950]" />}
          <span className="truncate" title={status.label}>
            {status.label}
          </span>
        </Badge>
      </span>
      <span onClick={(e) => e.stopPropagation()}>
        <ProjectCardMenu project={project} onRename={onRename} />
      </span>
    </div>
  )
}
