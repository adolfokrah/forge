import type { LiveEnvRow } from '@shared/models'
import { TableCell, TableRow } from '@renderer/components/ui/table'
import { BODY_ROW, CELL } from '../../lib/classes'
import { LiveStatus } from './LiveStatus'

/** A secret the live site still has but this project no longer does. */
export function RemovedSecretRow({ row }: { row: LiveEnvRow }): React.JSX.Element {
  return (
    <TableRow className={BODY_ROW}>
      <TableCell className={`${CELL} font-mono text-[11.5px] break-all`}>{row.key}</TableCell>
      <TableCell className={`${CELL} font-mono text-[11.5px] text-text-faint`}>—</TableCell>
      <TableCell className={CELL}>
        <LiveStatus row={row} />
      </TableCell>
      <TableCell className={CELL} />
    </TableRow>
  )
}
