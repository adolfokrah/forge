import type { Project } from '@shared/models'
import { Button } from '@renderer/components/ui/button'
import { TableCell, TableRow } from '@renderer/components/ui/table'
import { ProjectTile } from '@renderer/features/sidebar/components/ProjectTile'
import { BODY_ROW, CELL, CELL_NAME, CELL_NOTE, ROW_LINK } from '../../lib/classes'
import { lastOpened, tildePath } from '../../lib/project-list'

/** A project on this computer: its name and folder, when it was last opened, and Show in folder. */
export function ProjectTableRow({
  project,
  onReveal
}: {
  project: Project
  onReveal: () => void
}): React.JSX.Element {
  return (
    <TableRow className={BODY_ROW}>
      <TableCell className={CELL}>
        <span className="flex min-w-0 items-center gap-3">
          <span className="grid size-8 shrink-0 place-items-center rounded-[9px] border border-line-strong bg-ink-3">
            <ProjectTile id={project.id} />
          </span>
          <span className="min-w-0">
            <b className={CELL_NAME}>
              <span className="truncate">{project.name}</span>
            </b>
            <small className={`${CELL_NOTE} truncate`} title={project.path}>
              {tildePath(project.path)}
            </small>
          </span>
        </span>
      </TableCell>
      <TableCell className={CELL} />
      <TableCell className={`${CELL} text-text-faint`}>{lastOpened(project.updatedAt)}</TableCell>
      <TableCell className={CELL}>
        <Button variant="ghost" className={ROW_LINK} onClick={onReveal}>
          Show in folder
        </Button>
      </TableCell>
    </TableRow>
  )
}
