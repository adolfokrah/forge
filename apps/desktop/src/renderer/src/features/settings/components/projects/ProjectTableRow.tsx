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
        <b className={`${CELL_NAME} [&>i]:size-4 [&>i]:rounded-[4px] [&>i]:text-[9.5px]`}>
          <ProjectTile id={project.id} name={project.name} />
          <span className="truncate">{project.name}</span>
        </b>
        <small className={`${CELL_NOTE} truncate`} title={project.path}>
          {tildePath(project.path)}
        </small>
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
