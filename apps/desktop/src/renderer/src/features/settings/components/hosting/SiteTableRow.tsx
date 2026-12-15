import { ArrowUpRight } from 'lucide-react'
import { Button } from '@renderer/components/ui/button'
import { TableCell, TableRow } from '@renderer/components/ui/table'
import { BODY_ROW, CELL, CELL_NAME, CELL_NOTE, ROW_LINK } from '../../lib/classes'
import { siteHost } from '../../lib/hosting'
import type { SiteEntry } from '../../hooks/useHostingPage'
import { StatusDot } from '../layout/StatusDot'

/** One project's site: its address, plan and whether it's live, with Open or Open project. */
export function SiteTableRow({
  entry,
  pro,
  onOpenSite,
  onOpenProject
}: {
  entry: SiteEntry
  pro: boolean
  onOpenSite: () => void
  onOpenProject: () => void
}): React.JSX.Element {
  const { project, site } = entry
  return (
    <TableRow className={BODY_ROW}>
      <TableCell className={CELL}>
        <b className={CELL_NAME}>
          <span className="truncate">{site ? site.name : project.name}</span>
        </b>
        <small className={`${CELL_NOTE} truncate`}>
          {site ? siteHost(site.url) : 'Not published yet'}
        </small>
      </TableCell>
      <TableCell className={`${CELL} ${site ? '' : 'text-text-faint'}`}>
        {site ? (pro ? 'Pro plan' : 'Free plan') : '—'}
      </TableCell>
      <TableCell className={CELL}>
        <StatusDot tone={site ? 'ok' : 'off'}>{site ? 'Live' : 'Not published'}</StatusDot>
      </TableCell>
      <TableCell className={CELL}>
        <Button variant="ghost" className={ROW_LINK} onClick={site ? onOpenSite : onOpenProject}>
          {site ? (
            <>
              Open <ArrowUpRight className="size-[14px]" strokeWidth={1.8} />
            </>
          ) : (
            'Open project'
          )}
        </Button>
      </TableCell>
    </TableRow>
  )
}
