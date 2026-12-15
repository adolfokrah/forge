import type { Project } from '@shared/models'
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle
} from '@renderer/components/ui/item'
import { ProjectTile } from '@renderer/features/sidebar/components/ProjectTile'
import { shortPath } from '../lib/project-list'
import { ProjectCardMenu } from './ProjectCardMenu'
import { RenameInput } from './RenameInput'

/** One project on the Projects page: its icon, name, when it was last active and its folder. */
export function ProjectCard({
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
  const when = new Date(project.updatedAt).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric'
  })
  return (
    <Item
      variant="outline"
      role="button"
      tabIndex={0}
      data-testid="project-card"
      onClick={() => !renaming && onOpen()}
      onKeyDown={(e) => e.key === 'Enter' && !renaming && onOpen()}
      className="cursor-pointer flex-nowrap gap-3 rounded-[12px] border-line bg-card px-4 py-3 hover:border-line-strong hover:bg-ink-3/40"
    >
      <ItemMedia className="grid size-9 shrink-0 place-items-center rounded-[9px] border border-line bg-ink-2">
        <ProjectTile id={project.id} className="size-[18px]" />
      </ItemMedia>
      <ItemContent className="min-w-0 gap-0.5">
        {renaming ? (
          <div onClick={(e) => e.stopPropagation()}>
            <RenameInput project={project} onDone={onRenamed} />
          </div>
        ) : (
          <ItemTitle className="w-full truncate text-[15px] font-medium text-paper">
            {project.name}
          </ItemTitle>
        )}
        <ItemDescription className="line-clamp-1 text-[13px] text-text-faint">
          {when} · <span className="font-mono text-[12px]">{shortPath(project.path)}</span>
        </ItemDescription>
      </ItemContent>
      <ItemActions onClick={(e) => e.stopPropagation()}>
        <ProjectCardMenu project={project} onRename={onRename} />
      </ItemActions>
    </Item>
  )
}
