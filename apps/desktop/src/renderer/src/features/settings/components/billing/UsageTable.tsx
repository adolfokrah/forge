import type { BillingUsage } from '@shared/models'
import { TableCell, TableRow } from '@renderer/components/ui/table'
import { cn } from '@renderer/lib/cn'
import { BODY_ROW, CELL } from '../../lib/classes'
import { ITEMS, money, num, perMillionShort } from '../../lib/usage-format'
import { SettingsTable } from '../layout/SettingsTable'
import { UsageSection } from './UsageSection'

const NUM = 'text-right tabular-nums'

/** "How it's worked out": used, included, extra, price and amount for each kind of usage. */
export function UsageTable({ usage }: { usage: BillingUsage }): React.JSX.Element {
  return (
    <UsageSection title="How it’s worked out">
      <SettingsTable
        head={[
          '',
          <span key="u" className="block text-right">
            Used
          </span>,
          <span key="i" className="block text-right">
            Included
          </span>,
          <span key="e" className="block text-right">
            Extra
          </span>,
          <span key="p" className="block text-left">
            Price
          </span>,
          'Amount'
        ]}
        widths={['21.4%', '17.9%', '17.9%', '12.5%', '17.9%', '12.4%']}
      >
        {ITEMS.map((it) => {
          const l = usage.current[it.key]
          return (
            <TableRow key={it.key} className={BODY_ROW}>
              <TableCell className={CELL}>{it.label}</TableCell>
              <TableCell className={cn(CELL, NUM)}>
                {num(l.used)}
                {it.unit}
              </TableCell>
              <TableCell className={cn(CELL, NUM)}>
                {num(l.included)}
                {it.unit}
              </TableCell>
              <TableCell
                className={cn(
                  CELL,
                  NUM,
                  l.extra > 0 && 'underline decoration-text-faint underline-offset-[3px]'
                )}
              >
                {num(l.extra)}
                {it.unit}
              </TableCell>
              <TableCell className={cn(CELL, 'text-[12px] text-text-faint')}>
                {usage.plan === 'pro'
                  ? perMillionShort(l.pricePerMillion)
                  : 'Never charged on Free'}
              </TableCell>
              <TableCell className={cn(CELL, NUM)}>{money(l.cents)}</TableCell>
            </TableRow>
          )
        })}
      </SettingsTable>
    </UsageSection>
  )
}
