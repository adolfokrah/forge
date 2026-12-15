import type { Project } from '@shared/models'
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle
} from '@renderer/components/ui/item'
import { RenameInput } from '@renderer/features/projects/components/RenameInput'
import { ProjectTile } from '@renderer/features/sidebar/components/ProjectTile'
import { dayAgo, shortPath } from '../lib/home-copy'
import { RecentProjectMenu } from './RecentProjectMenu'

/** One recent project on Home: its tile, name and folder; click to open, or use its ⋯ menu. */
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
    <Item
      role="listitem"
      data-testid="recent-project"
      className="cursor-pointer flex-nowrap gap-3 rounded-[10px] px-3 py-2.5 hover:bg-ink-2 has-[[data-state=open]]:bg-ink-2"
      onClick={() => !renaming && onOpen()}
    >
      <ItemMedia className="translate-y-0! self-center!">
        <ProjectTile
          id={project.id}
          name={project.name}
          className="size-7 rounded-[7px] text-[12px]"
        />
      </ItemMedia>
      <ItemContent className="min-w-0 gap-0">
        <ItemTitle className="w-full text-[13px] leading-[1.6] font-medium text-paper">
          {renaming ? <RenameInput project={project} onDone={onRenamed} /> : project.name}
        </ItemTitle>
        <ItemDescription className="line-clamp-none block truncate text-nowrap font-mono text-[11.5px] leading-[1.6] text-text-faint">
          {shortPath(project.path)}
        </ItemDescription>
      </ItemContent>
      <ItemActions className="gap-2">
        <span className="text-[12px] text-text-faint">{dayAgo(project.updatedAt)}</span>
        <RecentProjectMenu project={project} onRename={onRename} />
      </ItemActions>
    </Item>
  )
}
