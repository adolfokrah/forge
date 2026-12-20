import type { SiteDomain } from '@shared/models'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@renderer/components/ui/table'
import { needsRecords, recordRows } from '../lib/domain-steps'
import { CopyValue } from './CopyValue'

/** The DNS records to add for these domains (a pair shares one table), as a table (frames: .recs): click a name or a value to copy it. */
export function DomainRecords({ domains }: { domains: SiteDomain[] }): React.JSX.Element {
  return (
    <div className="ml-[34px] overflow-hidden rounded-[10px] border border-line bg-ink">
      <Table className="table-fixed text-[13px]">
        <colgroup>
          <col className="w-[76px]" />
          <col className="w-[150px]" />
          <col />
        </colgroup>
        <TableHeader className="bg-ink-2 [&_tr]:border-line">
          <TableRow className="hover:bg-transparent">
            <TableHead className="h-auto px-3 py-2 text-[12px] font-normal text-text-faint">
              Type
            </TableHead>
            <TableHead className="h-auto px-2 py-2 text-[12px] font-normal text-text-faint">
              Name
            </TableHead>
            <TableHead className="h-auto px-2 py-2 text-[12px] font-normal text-text-faint">
              Value / Points to
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {domains
            .filter(needsRecords)
            .flatMap(recordRows)
            .map((r) => (
              <TableRow key={`${r.type}:${r.name}`} className="border-line hover:bg-transparent">
                <TableCell className="px-3 py-2 font-mono text-[12.5px] text-paper">
                  {r.type}
                </TableCell>
                <TableCell className="px-1 py-1 whitespace-normal">
                  <CopyValue
                    text={r.name}
                    title={`Copy ${r.name} · some providers want the full name: ${r.full}`}
                  />
                </TableCell>
                <TableCell className="py-1 pr-3 pl-1 whitespace-normal">
                  <CopyValue text={r.value} mono />
                </TableCell>
              </TableRow>
            ))}
        </TableBody>
      </Table>
    </div>
  )
}
