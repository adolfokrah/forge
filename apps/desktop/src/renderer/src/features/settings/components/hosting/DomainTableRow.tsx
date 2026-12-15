import type { SiteDomain } from '@shared/models'
import { Button } from '@renderer/components/ui/button'
import { TableCell, TableRow } from '@renderer/components/ui/table'
import { BODY_ROW, CELL, CELL_NAME, CELL_NOTE, ROW_LINK } from '../../lib/classes'
import { DOMAIN_LOOK } from '../../lib/hosting'
import { StatusDot } from '../layout/StatusDot'

/** One of your own domains: which site it points at, where it's up to, and its records. */
export function DomainTableRow({
  domain,
  siteName,
  onOpen
}: {
  domain: SiteDomain
  siteName: string
  onOpen: (anchor: HTMLElement) => void
}): React.JSX.Element {
  const look = DOMAIN_LOOK[domain.state]
  return (
    <TableRow className={BODY_ROW}>
      <TableCell className={CELL}>
        <b className={CELL_NAME}>
          <span className="truncate">{domain.hostname}</span>
        </b>
        {domain.message && <small className={`${CELL_NOTE} truncate`}>{domain.message}</small>}
      </TableCell>
      <TableCell className={`${CELL} truncate`}>{siteName}</TableCell>
      <TableCell className={CELL}>
        <StatusDot tone={look.tone}>{look.label}</StatusDot>
      </TableCell>
      <TableCell className={CELL}>
        <Button variant="ghost" className={ROW_LINK} onClick={(e) => onOpen(e.currentTarget)}>
          {look.action}
        </Button>
      </TableCell>
    </TableRow>
  )
}
