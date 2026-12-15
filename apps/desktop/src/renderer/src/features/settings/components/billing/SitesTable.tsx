import type { BillingUsage } from '@shared/models'
import { TableCell, TableRow } from '@renderer/components/ui/table'
import { cn } from '@renderer/lib/cn'
import { BODY_ROW, CELL, HEAD_RIGHT, NUM_CELL } from '../../lib/classes'
import { num } from '../../lib/usage-format'
import { SettingsTable } from '../layout/SettingsTable'
import { UsageSection } from './UsageSection'

/** "By site": each site's server requests, time, share and errors this month. */
export function SitesTable({ usage }: { usage: BillingUsage }): React.JSX.Element {
  const totalRequests = usage.sites.reduce((a, s) => a + (s.serverBytes ? s.requests : 0), 0)
  return (
    <UsageSection title="By site">
      {usage.sites.length ? (
        <SettingsTable
          head={[
            'Site',
            ...['Server requests', 'Server time', 'Share'].map((h) => (
              <span key={h} className={HEAD_RIGHT}>
                {h}
              </span>
            )),
            'Errors'
          ]}
          widths={['30%', '22%', '22%', '13%', '13%']}
        >
          {usage.sites.map((s) => {
            const counts = !!s.serverBytes
            return (
              <TableRow key={s.name} className={BODY_ROW}>
                <TableCell className={cn(CELL, 'font-mono text-[12.5px]')}>
                  {s.name}
                  {usage.paused.includes(s.name) && (
                    <span className="font-sans text-text-faint"> · paused</span>
                  )}
                </TableCell>
                <TableCell className={cn(CELL, NUM_CELL)}>
                  {counts ? num(s.requests) : '—'}
                </TableCell>
                <TableCell className={cn(CELL, NUM_CELL)}>
                  {!counts
                    ? '—'
                    : s.cpuMs < 1000
                      ? `${num(s.cpuMs)} ms`
                      : `${(s.cpuMs / 1000).toFixed(1)} s`}
                </TableCell>
                <TableCell className={cn(CELL, NUM_CELL)}>
                  {!counts ? (
                    <span className="text-text-faint" title="No server code: free and unlimited.">
                      Free
                    </span>
                  ) : totalRequests ? (
                    `${Math.round((s.requests / totalRequests) * 100)}%`
                  ) : (
                    '0%'
                  )}
                </TableCell>
                <TableCell className={cn(CELL, NUM_CELL)}>{num(s.errors)}</TableCell>
              </TableRow>
            )
          })}
        </SettingsTable>
      ) : (
        <p className="text-[13.5px] text-text-faint">No published sites yet.</p>
      )}
    </UsageSection>
  )
}
