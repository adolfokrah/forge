import type { SiteDomain } from '@shared/models'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@renderer/components/ui/table'
import { recordRows } from '../lib/domain-steps'
import { CopyTextButton } from './CopyTextButton'

/** The DNS records to add, as a table with Copy (frames: .recs). */
export function DomainRecords({ d }: { d: SiteDomain }): React.JSX.Element {
  return (
    <div className="ml-[34px] overflow-hidden rounded-[10px] border border-line bg-ink">
      <Table className="table-fixed text-[12px]">
        <colgroup>
          <col className="w-[76px]" />
          <col className="w-[128px]" />
          <col />
          <col className="w-[64px]" />
        </colgroup>
        <TableHeader className="bg-ink-2 [&_tr]:border-line">
          <TableRow className="hover:bg-transparent">
            <TableHead className="h-auto px-3 py-2 text-[11px] font-normal text-text-faint">
              Type
            </TableHead>
            <TableHead className="h-auto px-1 py-2 text-[11px] font-normal text-text-faint">
              Name
            </TableHead>
            <TableHead className="h-auto px-1 py-2 text-[11px] font-normal text-text-faint">
              Value / Points to
            </TableHead>
            <TableHead className="h-auto" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {recordRows(d).map((r) => (
            <TableRow key={`${r.type}:${r.name}`} className="border-line hover:bg-transparent">
              <TableCell className="px-3 py-2 font-mono text-[11.5px] text-paper">
                {r.type}
              </TableCell>
              <TableCell
                className="truncate px-1 py-2 text-paper"
                title={`Some providers want the full name: ${r.full}`}
              >
                {r.name}
              </TableCell>
              <TableCell
                className="truncate px-1 py-2 font-mono text-[11.5px] text-paper"
                title={r.value}
              >
                {r.value}
              </TableCell>
              <TableCell className="py-2 pr-3 pl-0 text-right">
                <CopyTextButton text={r.value} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
